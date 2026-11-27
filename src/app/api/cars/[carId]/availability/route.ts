import { auth } from "@/auth";
import { getAvailableSlotsForCar } from "@/lib/bookings";
import { connectToDB } from "@/lib/db";
import {
  addDaysToDateString,
  getTrackNow,
  isValidDateString,
} from "@/lib/time";
import { BOOKING_WINDOW_DAYS } from "@/lib/validations/booking";
import Car from "@/models/Car";
import mongoose from "mongoose";
import { NextRequest, NextResponse } from "next/server";

type RouteContext = {
  params: Promise<{ carId: string }>;
};

export async function GET(req: NextRequest, context: RouteContext) {
  try {
    const { carId } = await context.params;
    const date = req.nextUrl.searchParams.get("date") ?? "";

    if (!mongoose.isValidObjectId(carId)) {
      return NextResponse.json({ error: "Invalid car." }, { status: 400 });
    }

    if (!isValidDateString(date)) {
      return NextResponse.json(
        { error: "Date must be in YYYY-MM-DD format." },
        { status: 400 },
      );
    }

    const { dateStr: today } = getTrackNow();

    if (date > addDaysToDateString(today, BOOKING_WINDOW_DAYS)) {
      return NextResponse.json(
        { slots: [] },
        { status: 200, headers: { "Cache-Control": "no-store" } },
      );
    }

    await connectToDB();

    const carExists = await Car.exists({ _id: carId, isAvailable: true });

    if (!carExists) {
      return NextResponse.json({ error: "Car not found." }, { status: 404 });
    }

    const session = await auth();
    const slots = await getAvailableSlotsForCar(carId, date, session?.user?.id);

    return NextResponse.json(
      { slots },
      { status: 200, headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    console.error("GET /api/cars/[carId]/availability error:", error);
    return NextResponse.json(
      { error: "Failed to load available times." },
      { status: 500 },
    );
  }
}
