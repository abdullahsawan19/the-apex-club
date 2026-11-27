import { auth } from "@/auth";
import { getAppUrl } from "@/lib/app-url";
import {
  MAX_PENDING_BOOKINGS_PER_USER,
  cancelUserPendingForSlot,
  countUserPendingBookings,
} from "@/lib/booking-actions";
import {
  PENDING_HOLD_MINUTES,
  getAvailableSlotsForCar,
  releaseExpiredPendingBookings,
} from "@/lib/bookings";
import { connectToDB } from "@/lib/db";
import { getStripe } from "@/lib/stripe";
import { addDaysToDateString, getTrackNow } from "@/lib/time";
import {
  BOOKING_WINDOW_DAYS,
  createBookingSchema,
} from "@/lib/validations/booking";
import Booking from "@/models/Booking";
import Car, { type ICar } from "@/models/Car";
import { NextRequest, NextResponse } from "next/server";

function isDuplicateKeyError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: number }).code === 11000
  );
}

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    const user = session?.user;

    if (!user?.id) {
      return NextResponse.json(
        { error: "Please sign in to book a session." },
        { status: 401 },
      );
    }

    if (!user.email) {
      return NextResponse.json(
        { error: "Your account has no email address." },
        { status: 400 },
      );
    }

    const body = await req.json().catch(() => null);
    const parsed = createBookingSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Invalid booking request.",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 },
      );
    }

    const { carId, sessionDate, sessionSlot } = parsed.data;
    const { dateStr: today } = getTrackNow();

    if (
      sessionDate < today ||
      sessionDate > addDaysToDateString(today, BOOKING_WINDOW_DAYS)
    ) {
      return NextResponse.json(
        {
          error: `Please choose a date within the next ${BOOKING_WINDOW_DAYS} days.`,
        },
        { status: 400 },
      );
    }

    await connectToDB();

    const car = await Car.findById(carId).lean<ICar | null>();

    if (!car) {
      return NextResponse.json({ error: "Car not found." }, { status: 404 });
    }

    if (!car.isAvailable) {
      return NextResponse.json(
        { error: "This car is currently unavailable." },
        { status: 409 },
      );
    }

    await releaseExpiredPendingBookings();
    await cancelUserPendingForSlot(user.id, sessionDate, sessionSlot);

    const pendingCount = await countUserPendingBookings(user.id);

    if (pendingCount >= MAX_PENDING_BOOKINGS_PER_USER) {
      return NextResponse.json(
        {
          error: `You already have ${MAX_PENDING_BOOKINGS_PER_USER} unpaid bookings. Pay for one or cancel it from My Bookings first.`,
        },
        { status: 409 },
      );
    }

    const availableSlots = await getAvailableSlotsForCar(carId, sessionDate);

    if (!availableSlots.includes(sessionSlot)) {
      return NextResponse.json(
        {
          error:
            "This time slot is no longer available. Please choose another one.",
        },
        { status: 409 },
      );
    }

    const expiresAtSeconds =
      Math.floor(Date.now() / 1000) + PENDING_HOLD_MINUTES * 60;

    const booking = await Booking.create({
      car: car._id,
      user: user.id,
      customerName: user.name ?? user.email,
      customerEmail: user.email,
      sessionDate,
      sessionSlot,
      totalPrice: car.pricePerSession,
      status: "Pending",
      paymentStatus: "Unpaid",
      expiresAt: new Date(expiresAtSeconds * 1000),
    });

    const bookingId = String(booking._id);
    const appUrl = getAppUrl();
    const title = `${car.brand} ${car.name}`;

    try {
      const checkout = await getStripe().checkout.sessions.create({
        mode: "payment",
        customer_email: user.email,
        client_reference_id: bookingId,
        metadata: { bookingId },
        payment_intent_data: { metadata: { bookingId } },
        line_items: [
          {
            quantity: 1,
            price_data: {
              currency: "usd",
              unit_amount: Math.round(car.pricePerSession * 100),
              product_data: {
                name: `${title} - Track session`,
                description: `${sessionDate} | ${sessionSlot}`,
              },
            },
          },
        ],
        expires_at: expiresAtSeconds,
        success_url: `${appUrl}/payment/success?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${appUrl}/payment/cancel?booking_id=${bookingId}`,
      });

      if (!checkout.url) {
        throw new Error("Stripe did not return a checkout URL.");
      }

      booking.stripeSessionId = checkout.id;
      await booking.save();

      return NextResponse.json(
        { url: checkout.url, bookingId },
        { status: 201 },
      );
    } catch (stripeError) {
      console.error("Stripe checkout creation failed:", stripeError);

      await Booking.updateOne(
        { _id: booking._id },
        { $set: { status: "Cancelled" } },
      );

      return NextResponse.json(
        { error: "Could not start the payment. Please try again." },
        { status: 502 },
      );
    }
  } catch (error) {
    if (isDuplicateKeyError(error)) {
      return NextResponse.json(
        {
          error: "This time slot was just taken. Please choose another one.",
        },
        { status: 409 },
      );
    }

    console.error("POST /api/bookings error:", error);
    return NextResponse.json(
      { error: "Failed to create the booking." },
      { status: 500 },
    );
  }
}
