import { auth } from "@/auth";
import { connectToDB } from "@/lib/db";
import { generateUniqueCarSlug } from "@/lib/slug";
import { carCreateSchema } from "@/lib/validations/car";
import Car from "@/models/Car";
import { NextRequest, NextResponse } from "next/server";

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
    const parsed = carCreateSchema.safeParse(body);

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

    // The slug is generated on the server, never typed by the admin.
    const slug = await generateUniqueCarSlug(
      parsed.data.brand,
      parsed.data.name,
    );

    const newCar = await Car.create({ ...parsed.data, slug });

    return NextResponse.json(
      {
        message: "Vehicle created successfully.",
        car: newCar,
      },
      { status: 201 },
    );
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      (error as { code?: number }).code === 11000
    ) {
      return NextResponse.json(
        { error: "A car with the same URL already exists. Try again." },
        { status: 409 },
      );
    }

    console.error("POST /api/cars error:", error);
    return NextResponse.json(
      { error: "Failed to save vehicle to database." },
      { status: 500 },
    );
  }
}
