import { auth } from "@/auth";
import { connectToDB } from "@/lib/db";
import { DEFAULT_SESSION_SLOTS } from "@/lib/schedule";
import BlockedDate from "@/models/BlockedDate";
import Car from "@/models/Car";
import mongoose from "mongoose";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

const slotEnum = z.enum(DEFAULT_SESSION_SLOTS);

const createBlockedDateSchema = z.object({
  date: z
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be in YYYY-MM-DD format"),
  reason: z
    .string()
    .trim()
    .min(2, "Reason must be at least 2 characters")
    .max(120, "Reason is too long"),
  carId: z
    .string()
    .trim()
    .nullable()
    .optional()
    .refine(
      (val) => !val || mongoose.isValidObjectId(val),
      "Invalid vehicle ID",
    ),
  slots: z.array(slotEnum).optional().default([]),
});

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

export async function GET() {
  try {
    await connectToDB();
    void Car;

    const blocks = await BlockedDate.find({})
      .populate("car", "name brand")
      .sort({ date: 1, createdAt: -1 })
      .lean();

    const formatted = blocks.map((item) => {
      const populatedCar =
        item.car && typeof item.car === "object"
          ? (item.car as { _id?: unknown; name?: string; brand?: string })
          : null;

      return {
        id: String(item._id),
        date: item.date,
        reason: item.reason,
        carId: populatedCar?._id ? String(populatedCar._id) : null,
        carName: populatedCar
          ? `${populatedCar.brand ?? ""} ${populatedCar.name ?? ""}`.trim()
          : null,
        slots: Array.isArray(item.slots) ? item.slots : [],
      };
    });

    return NextResponse.json({ blockedDates: formatted }, { status: 200 });
  } catch (error) {
    console.error("GET /api/blocked-dates error:", error);
    return NextResponse.json(
      { error: "Failed to fetch blocked dates." },
      { status: 500 },
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const guard = await requireAdmin();
    if (guard.error) return guard.error;

    const body = await req.json();
    const parsed = createBlockedDateSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Invalid blocked date payload.",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 },
      );
    }

    await connectToDB();

    let carObjectId: mongoose.Types.ObjectId | null = null;
    if (parsed.data.carId) {
      const carExists = await Car.exists({ _id: parsed.data.carId });
      if (!carExists) {
        return NextResponse.json(
          { error: "Selected vehicle not found." },
          { status: 404 },
        );
      }
      carObjectId = new mongoose.Types.ObjectId(parsed.data.carId);
    }

    const uniqueSlots = DEFAULT_SESSION_SLOTS.filter((slot) =>
      parsed.data.slots.includes(slot),
    );

    const created = await BlockedDate.create({
      date: parsed.data.date,
      reason: parsed.data.reason,
      car: carObjectId,
      slots: uniqueSlots,
    });

    const populatedCar = carObjectId
      ? await Car.findById(carObjectId).select("name brand").lean()
      : null;

    return NextResponse.json(
      {
        message: "Blocked schedule created.",
        blockedDate: {
          id: String(created._id),
          date: created.date,
          reason: created.reason,
          carId: carObjectId ? String(carObjectId) : null,
          carName: populatedCar
            ? `${populatedCar.brand ?? ""} ${populatedCar.name ?? ""}`.trim()
            : null,
          slots: created.slots,
        },
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("POST /api/blocked-dates error:", error);
    return NextResponse.json(
      { error: "Failed to create blocked date." },
      { status: 500 },
    );
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const guard = await requireAdmin();
    if (guard.error) return guard.error;

    const id = req.nextUrl.searchParams.get("id")?.trim() ?? "";

    if (!mongoose.isValidObjectId(id)) {
      return NextResponse.json(
        { error: "Valid blocked date ID is required." },
        { status: 400 },
      );
    }

    await connectToDB();

    const deleted = await BlockedDate.findByIdAndDelete(id).lean();

    if (!deleted) {
      return NextResponse.json(
        { error: "Blocked date record not found." },
        { status: 404 },
      );
    }

    return NextResponse.json(
      { message: "Blocked schedule removed." },
      { status: 200 },
    );
  } catch (error) {
    console.error("DELETE /api/blocked-dates error:", error);
    return NextResponse.json(
      { error: "Failed to remove blocked date." },
      { status: 500 },
    );
  }
}
