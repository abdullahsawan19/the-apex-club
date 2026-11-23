import { auth } from "@/auth";
import { connectToDB } from "@/lib/db";
import Booking from "@/models/Booking";
import Car from "@/models/Car";
import mongoose from "mongoose";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

const updateCarSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Car name must be at least 2 characters")
    .optional(),
  brand: z.string().trim().min(2, "Brand is required").optional(),
  horsepower: z.coerce
    .number()
    .int("Horsepower must be a whole number")
    .positive("Horsepower must be greater than 0")
    .optional(),
  transmission: z.enum(["Manual", "Automatic", "PDK"]).optional(),
  pricePerSession: z.coerce
    .number()
    .positive("Price per session must be greater than 0")
    .optional(),
  category: z.enum(["Classic", "Sports", "Supercar"]).optional(),
  imageUrl: z
    .string()
    .trim()
    .min(1, "Image URL or uploaded image is required")
    .optional(),
  isAvailable: z.boolean().optional(),
});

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
    const parsed = updateCarSchema.safeParse(body);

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
      { new: true, runValidators: true },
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
