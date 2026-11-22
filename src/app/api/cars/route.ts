import { auth } from "@/auth";
import { connectToDB } from "@/lib/db";
import Car from "@/models/Car";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

const createCarSchema = z.object({
  name: z.string().trim().min(2, "Car name must be at least 2 characters"),
  brand: z.string().trim().min(2, "Brand is required"),
  horsepower: z.coerce
    .number()
    .int("Horsepower must be a whole number")
    .positive("Horsepower must be greater than 0"),
  transmission: z.enum(["Manual", "Automatic", "PDK"]),
  pricePerSession: z.coerce
    .number()
    .positive("Price per session must be greater than 0"),
  category: z.enum(["Classic", "Sports", "Supercar"]),
  imageUrl: z.string().trim().min(1, "Image URL or uploaded image is required"),
  isAvailable: z.boolean().default(true),
});

export async function GET() {
  try {
    await connectToDB();
    const cars = await Car.find({}).sort({ createdAt: -1 }).lean();

    return NextResponse.json({ cars }, { status: 200 });
  } catch (error) {
    console.error("GET /api/cars error:", error);
    return NextResponse.json(
      { error: "Failed to fetch vehicles." },
      { status: 500 },
    );
  }
}

export async function POST(req: NextRequest) {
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

    const body = await req.json();
    const parsed = createCarSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Invalid vehicle data.",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 },
      );
    }

    await connectToDB();

    const newCar = await Car.create(parsed.data);

    return NextResponse.json(
      {
        message: "Vehicle created successfully.",
        car: newCar,
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("POST /api/cars error:", error);
    return NextResponse.json(
      { error: "Failed to save vehicle to database." },
      { status: 500 },
    );
  }
}
