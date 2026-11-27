import { auth } from "@/auth";
import { connectToDB } from "@/lib/db";
import { updateProfileSchema } from "@/lib/validations/profile";
import User from "@/models/User";
import { NextRequest, NextResponse } from "next/server";

export async function PATCH(req: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "Please sign in first." },
        { status: 401 },
      );
    }

    const body = await req.json().catch(() => null);
    const parsed = updateProfileSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid experience level." },
        { status: 400 },
      );
    }

    await connectToDB();

    const updated = await User.findByIdAndUpdate(
      session.user.id,
      { $set: { experienceTier: parsed.data.experienceTier } },
      { returnDocument: "after", runValidators: true },
    ).lean();

    if (!updated) {
      return NextResponse.json({ error: "User not found." }, { status: 404 });
    }

    return NextResponse.json(
      { experienceTier: parsed.data.experienceTier },
      { status: 200 },
    );
  } catch (error) {
    console.error("PATCH /api/account/profile error:", error);
    return NextResponse.json(
      { error: "Failed to update your profile." },
      { status: 500 },
    );
  }
}
