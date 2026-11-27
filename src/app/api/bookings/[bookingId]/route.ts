import { auth } from "@/auth";
import { cancelPendingBooking } from "@/lib/booking-actions";
import { isSessionFinished } from "@/lib/bookings";
import { connectToDB } from "@/lib/db";
import { getStripe } from "@/lib/stripe";
import Booking from "@/models/Booking";
import mongoose from "mongoose";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

const updateBookingStatusSchema = z.object({
  status: z.enum(["Pending", "Confirmed", "Completed", "Cancelled"]),
  markPaid: z.boolean().optional(),
});

type RouteContext = {
  params: Promise<{ bookingId: string }>;
};

function isDuplicateKeyError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: number }).code === 11000
  );
}

function getStripeErrorCode(error: unknown): string | undefined {
  if (typeof error === "object" && error !== null && "code" in error) {
    const code = (error as { code?: unknown }).code;
    return typeof code === "string" ? code : undefined;
  }

  return undefined;
}

export async function PATCH(req: NextRequest, context: RouteContext) {
  try {
    const session = await auth();

    if (!session?.user) {
      return NextResponse.json(
        { error: "Unauthorized. Please sign in first." },
        { status: 401 },
      );
    }

    if (session.user.role !== "Admin") {
      return NextResponse.json(
        { error: "Forbidden. Admin access required." },
        { status: 403 },
      );
    }

    const { bookingId } = await context.params;

    if (!mongoose.isValidObjectId(bookingId)) {
      return NextResponse.json(
        { error: "Invalid booking ID." },
        { status: 400 },
      );
    }

    const body = await req.json().catch(() => null);
    const parsed = updateBookingStatusSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Invalid booking status.",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 },
      );
    }

    await connectToDB();

    const booking = await Booking.findById(bookingId).lean();

    if (!booking) {
      return NextResponse.json(
        { error: "Booking not found." },
        { status: 404 },
      );
    }

    const newStatus = parsed.data.status;
    const markPaid = parsed.data.markPaid === true;
    const currentPayment = booking.paymentStatus ?? "Unpaid";

    if (newStatus === booking.status) {
      return NextResponse.json(
        {
          booking: {
            id: String(booking._id),
            status: booking.status,
            paymentStatus: currentPayment,
          },
          refunded: false,
          markedPaid: false,
        },
        { status: 200 },
      );
    }

    if (newStatus === "Pending") {
      return NextResponse.json(
        {
          error:
            "A booking becomes pending automatically when a driver starts a payment.",
        },
        { status: 409 },
      );
    }

    if (currentPayment === "Refunded" && newStatus !== "Cancelled") {
      return NextResponse.json(
        {
          error:
            "This booking was refunded and cannot be reactivated. Ask the driver to make a new booking.",
        },
        { status: 409 },
      );
    }

    if (
      newStatus === "Completed" &&
      !isSessionFinished(booking.sessionDate, booking.sessionSlot)
    ) {
      return NextResponse.json(
        {
          error:
            "A session can only be marked as completed after it has taken place.",
        },
        { status: 409 },
      );
    }

    const activating = newStatus === "Confirmed" || newStatus === "Completed";

    if (activating && currentPayment === "Unpaid" && !markPaid) {
      return NextResponse.json(
        {
          error:
            "This booking has not been paid. Mark it as paid manually to continue.",
          code: "PAYMENT_REQUIRED",
        },
        { status: 409 },
      );
    }

    if (newStatus === "Cancelled") {
      if (currentPayment === "Paid") {
        if (!booking.stripePaymentIntentId) {
          await Booking.updateOne(
            { _id: booking._id },
            { $set: { status: "Cancelled" } },
          );

          return NextResponse.json(
            {
              booking: {
                id: String(booking._id),
                status: "Cancelled",
                paymentStatus: "Paid",
              },
              refunded: false,
              markedPaid: false,
              note: "Cancelled. No Stripe payment was found for this booking, so nothing was refunded automatically. Refund the driver manually if needed.",
            },
            { status: 200 },
          );
        }

        try {
          await getStripe().refunds.create(
            { payment_intent: booking.stripePaymentIntentId },
            { idempotencyKey: `admin_refund_${bookingId}` },
          );
        } catch (error) {
          if (getStripeErrorCode(error) !== "charge_already_refunded") {
            console.error("Admin refund failed:", error);

            return NextResponse.json(
              {
                error:
                  "The refund failed, so the booking was not cancelled. Try again or refund it from the Stripe dashboard.",
              },
              { status: 502 },
            );
          }
        }

        await Booking.updateOne(
          { _id: booking._id },
          { $set: { status: "Cancelled", paymentStatus: "Refunded" } },
        );

        return NextResponse.json(
          {
            booking: {
              id: String(booking._id),
              status: "Cancelled",
              paymentStatus: "Refunded",
            },
            refunded: true,
            markedPaid: false,
          },
          { status: 200 },
        );
      }

      if (booking.status === "Pending") {
        await cancelPendingBooking(bookingId);
      }
    }

    const markingPaid = activating && currentPayment === "Unpaid";

    if (
      markingPaid &&
      booking.status === "Pending" &&
      booking.stripeSessionId
    ) {
      try {
        await getStripe().checkout.sessions.expire(booking.stripeSessionId);
      } catch (error) {
        console.error("Could not expire the Stripe checkout session:", error);
      }
    }

    const updated = await Booking.findByIdAndUpdate(
      bookingId,
      {
        $set: {
          status: newStatus,
          ...(markingPaid ? { paymentStatus: "Paid" } : {}),
        },
        ...(activating ? { $unset: { expiresAt: "" } } : {}),
      },
      { returnDocument: "after", runValidators: true },
    ).lean();

    if (!updated) {
      return NextResponse.json(
        { error: "Booking not found." },
        { status: 404 },
      );
    }

    return NextResponse.json(
      {
        booking: {
          id: String(updated._id),
          status: updated.status,
          paymentStatus: updated.paymentStatus ?? "Unpaid",
        },
        refunded: false,
        markedPaid: markingPaid,
      },
      { status: 200 },
    );
  } catch (error) {
    if (isDuplicateKeyError(error)) {
      return NextResponse.json(
        {
          error: "This time slot is already taken by another active booking.",
        },
        { status: 409 },
      );
    }

    console.error("PATCH /api/bookings/[bookingId] error:", error);
    return NextResponse.json(
      { error: "Failed to update booking status." },
      { status: 500 },
    );
  }
}
