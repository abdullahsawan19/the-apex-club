import { auth } from "@/auth";
import { connectToDB } from "@/lib/db";
import { carUpdateSchema } from "@/lib/validations/car";
import Booking from "@/models/Booking";
import Car from "@/models/Car";
import mongoose from "mongoose";
import { NextRequest, NextResponse } from "next/server";

type RouteContext = {
  params: Promise<{ carId: string }>;
};

async function requireAdmin() {
  const session = await auth();

  if (!session?.user) {
    return {
      error: NextResponse.json(
        { error: "Unauthorized. Please sign in first." },
        { status: 401 },
      ),
    };
  }

  if (session.user.role !== "Admin") {
    return {
      error: NextResponse.json(
        { error: "Forbidden. Admin access required." },
        { status: 403 },
      ),
    };
  }

  return { session };
}

export async function GET(_req: NextRequest, context: RouteContext) {
  try {
    const { carId } = await context.params;

    if (!mongoose.isValidObjectId(carId)) {
      return NextResponse.json(
        { error: "Invalid vehicle ID." },
        { status: 400 },
      );
    }

    await connectToDB();
    const car = await Car.findById(carId).lean();

    if (!car) {
      return NextResponse.json(
        { error: "Vehicle not found." },
        { status: 404 },
      );
    }

    return NextResponse.json({ car }, { status: 200 });
  } catch (error) {
    console.error("GET /api/cars/[carId] error:", error);
    return NextResponse.json(
      { error: "Failed to fetch vehicle." },
      { status: 500 },
    );
  }
}

export async function PATCH(req: NextRequest, context: RouteContext) {
  try {
    const guard = await requireAdmin();
    if (guard.error) return guard.error;

    const { carId } = await context.params;

    if (!mongoose.isValidObjectId(carId)) {
      return NextResponse.json(
        { error: "Invalid vehicle ID." },
        { status: 400 },
      );
    }

    const body = await req.json();
    const parsed = carUpdateSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Invalid vehicle update data.",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 },
      );
    }

    const updates = Object.fromEntries(
      Object.entries(parsed.data).filter(([, value]) => value !== undefined),
    );

    if (Object.keys(updates).length === 0) {
      return NextResponse.json(
        { error: "No valid fields provided for update." },
        { status: 400 },
      );
    }

    await connectToDB();

    const updatedCar = await Car.findByIdAndUpdate(
      carId,
      { $set: updates },
      { returnDocument: "after", runValidators: true },
    ).lean();

    if (!updatedCar) {
      return NextResponse.json(
        { error: "Vehicle not found." },
        { status: 404 },
      );
    }

    return NextResponse.json(
      {
        message: "Vehicle updated successfully.",
        car: updatedCar,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("PATCH /api/cars/[carId] error:", error);
    return NextResponse.json(
      { error: "Failed to update vehicle." },
      { status: 500 },
    );
  }
}

export async function DELETE(_req: NextRequest, context: RouteContext) {
  try {
    const guard = await requireAdmin();
    if (guard.error) return guard.error;

    const { carId } = await context.params;

    if (!mongoose.isValidObjectId(carId)) {
      return NextResponse.json(
        { error: "Invalid vehicle ID." },
        { status: 400 },
      );
    }

    await connectToDB();

    const activeBookings = await Booking.countDocuments({
      car: carId,
      status: { $in: ["Pending", "Confirmed"] },
    });

    if (activeBookings > 0) {
      return NextResponse.json(
        {
          error: `Cannot delete: this car has ${activeBookings} active booking(s). Cancel them first or mark the car as unavailable.`,
        },
        { status: 409 },
      );
    }

    const deletedCar = await Car.findByIdAndDelete(carId).lean();

    if (!deletedCar) {
      return NextResponse.json(
        { error: "Vehicle not found." },
        { status: 404 },
      );
    }

    return NextResponse.json(
      { message: "Vehicle deleted successfully." },
      { status: 200 },
    );
  } catch (error) {
    console.error("DELETE /api/cars/[carId] error:", error);
    return NextResponse.json(
      { error: "Failed to delete vehicle." },
      { status: 500 },
    );
  }
}
