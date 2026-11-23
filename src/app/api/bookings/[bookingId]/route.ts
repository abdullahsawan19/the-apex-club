import { auth } from "@/auth";
import { connectToDB } from "@/lib/db";
import Booking from "@/models/Booking";
import mongoose from "mongoose";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

const updateBookingStatusSchema = z.object({
  status: z.enum(["Pending", "Confirmed", "Completed", "Cancelled"]),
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

    const body = await req.json();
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

    const updatedBooking = await Booking.findByIdAndUpdate(
      bookingId,
      { $set: { status: parsed.data.status } },
      { new: true, runValidators: true },
    ).lean();

    if (!updatedBooking) {
      return NextResponse.json(
        { error: "Booking not found." },
        { status: 404 },
      );
    }

    return NextResponse.json(
      {
        message: "Booking status updated.",
        booking: {
          id: String(updatedBooking._id),
          status: updatedBooking.status,
        },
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
