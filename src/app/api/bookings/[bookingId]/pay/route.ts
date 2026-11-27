import { auth } from "@/auth";
import { connectToDB } from "@/lib/db";
import { getStripe } from "@/lib/stripe";
import Booking from "@/models/Booking";
import mongoose from "mongoose";
import { NextRequest, NextResponse } from "next/server";

type RouteContext = {
  params: Promise<{ bookingId: string }>;
};

export async function POST(_req: NextRequest, context: RouteContext) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "Please sign in first." },
        { status: 401 },
      );
    }

    const { bookingId } = await context.params;

    if (!mongoose.isValidObjectId(bookingId)) {
      return NextResponse.json({ error: "Invalid booking." }, { status: 400 });
    }

    await connectToDB();

    const booking = await Booking.findOne({
      _id: bookingId,
      user: session.user.id,
    }).lean();

    if (!booking) {
      return NextResponse.json(
        { error: "Booking not found." },
        { status: 404 },
      );
    }

    if (
      booking.status !== "Pending" ||
      booking.paymentStatus !== "Unpaid" ||
      !booking.stripeSessionId
    ) {
      return NextResponse.json(
        { error: "This booking is not waiting for payment." },
        { status: 409 },
      );
    }

    if (booking.expiresAt && booking.expiresAt.getTime() <= Date.now()) {
      return NextResponse.json(
        { error: "The payment window for this booking has expired." },
        { status: 410 },
      );
    }

    const checkout = await getStripe().checkout.sessions.retrieve(
      booking.stripeSessionId,
    );

    if (checkout.status === "open" && checkout.url) {
      return NextResponse.json({ url: checkout.url }, { status: 200 });
    }

    if (checkout.status === "complete") {
      return NextResponse.json(
        { error: "Your payment was received. Confirming your booking now." },
        { status: 409 },
      );
    }

    return NextResponse.json(
      { error: "The payment session expired. Please book again." },
      { status: 410 },
    );
  } catch (error) {
    console.error("POST /api/bookings/[bookingId]/pay error:", error);
    return NextResponse.json(
      { error: "Could not resume the payment." },
      { status: 500 },
    );
  }
}
