import { auth } from "@/auth";
import { generateChatReply, isAiConfigured } from "@/lib/ai";
import { buildLapCoachPrompt } from "@/lib/ai-prompts";
import { connectToDB } from "@/lib/db";
import { formatLapTime, parseLapTime } from "@/lib/lap-time";
import { checkRateLimit } from "@/lib/rate-limit";
import { getTrackNow } from "@/lib/time";
import { TRACK, assessLap } from "@/lib/track";
import { lapCoachRequestSchema } from "@/lib/validations/ai";
import Booking from "@/models/Booking";
import Car, { type ICar } from "@/models/Car";
import User from "@/models/User";
import { NextRequest, NextResponse } from "next/server";

const RATE_LIMIT = 20;
const RATE_WINDOW_MS = 10 * 60 * 1000;

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    const user = session?.user;

    if (!user?.id) {
      return NextResponse.json(
        { error: "Please sign in to use the lap coach." },
        { status: 401 },
      );
    }

    if (!isAiConfigured()) {
      return NextResponse.json(
        { error: "The AI assistant is not configured yet." },
        { status: 503 },
      );
    }

    const limit = checkRateLimit(`lap:${user.id}`, RATE_LIMIT, RATE_WINDOW_MS);

    if (!limit.allowed) {
      return NextResponse.json(
        { error: "Too many requests. Please wait a bit and try again." },
        {
          status: 429,
          headers: { "Retry-After": String(limit.retryAfterSeconds) },
        },
      );
    }

    const body = await req.json().catch(() => null);
    const parsed = lapCoachRequestSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid request." },
        { status: 400 },
      );
    }

    const { bookingId, lapTime, messages } = parsed.data;
    const lapSeconds = parseLapTime(lapTime);

    if (lapSeconds === null) {
      return NextResponse.json(
        { error: "Enter your lap time like 1:23.456." },
        { status: 400 },
      );
    }

    if (lapSeconds < TRACK.minLapSeconds || lapSeconds > TRACK.maxLapSeconds) {
      return NextResponse.json(
        { error: "That lap time looks unrealistic for this track." },
        { status: 400 },
      );
    }

    await connectToDB();

    const booking = await Booking.findOne({
      _id: bookingId,
      user: user.id,
      status: { $in: ["Confirmed", "Completed"] },
    }).lean();

    if (!booking) {
      return NextResponse.json(
        { error: "Booking not found." },
        { status: 404 },
      );
    }

    const { dateStr: today } = getTrackNow();

    if (booking.sessionDate > today) {
      return NextResponse.json(
        { error: "You can analyze a lap after your session has taken place." },
        { status: 400 },
      );
    }

    const car = await Car.findById(booking.car).lean<ICar | null>();

    if (!car) {
      return NextResponse.json(
        { error: "The car for this booking is no longer in the fleet." },
        { status: 404 },
      );
    }

    const profile = await User.findById(user.id)
      .select("experienceTier")
      .lean<{ experienceTier?: string } | null>();

    const assessment = assessLap(car.category, lapSeconds);

    const system = buildLapCoachPrompt({
      car: {
        brand: car.brand,
        name: car.name,
        category: car.category,
        horsepower: car.horsepower,
        transmission: car.transmission,
        driveType: car.driveType ?? "RWD",
      },
      tier: profile?.experienceTier ?? null,
      formattedLapTime: formatLapTime(lapSeconds),
      assessment,
    });

    const reply = await generateChatReply({ system, messages });

    return NextResponse.json(
      {
        reply:
          reply ||
          "I could not generate an analysis this time. Please try again.",
        assessment,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("POST /api/ai/lap-coach error:", error);
    return NextResponse.json(
      { error: "The lap coach could not answer right now. Please try again." },
      { status: 502 },
    );
  }
}
