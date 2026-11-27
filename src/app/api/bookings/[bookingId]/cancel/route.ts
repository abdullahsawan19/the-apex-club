import { auth } from "@/auth";
import { cancelPendingBooking } from "@/lib/booking-actions";
import { connectToDB } from "@/lib/db";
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

    const cancelled = await cancelPendingBooking(bookingId, session.user.id);

    if (!cancelled) {
      return NextResponse.json(
        { error: "Only unpaid pending bookings can be cancelled here." },
        { status: 409 },
      );
    }

    return NextResponse.json({ ok: true }, { status: 200 });
  } catch (error) {
    console.error("POST /api/bookings/[bookingId]/cancel error:", error);
    return NextResponse.json(
      { error: "Could not cancel the booking." },
      { status: 500 },
    );
  }
}
