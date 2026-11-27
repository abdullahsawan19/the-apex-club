import { auth } from "@/auth";
import { generateChatReply, isAiConfigured } from "@/lib/ai";
import { buildConciergePrompt, findMentionedCars } from "@/lib/ai-prompts";
import { getAvailableCars } from "@/lib/cars";
import { connectToDB } from "@/lib/db";
import { checkRateLimit, getClientKey } from "@/lib/rate-limit";
import { conciergeRequestSchema } from "@/lib/validations/ai";
import User from "@/models/User";
import { NextRequest, NextResponse } from "next/server";

const RATE_LIMIT = 20;
const RATE_WINDOW_MS = 10 * 60 * 1000;

export async function POST(req: NextRequest) {
  try {
    if (!isAiConfigured()) {
      return NextResponse.json(
        { error: "The AI assistant is not configured yet." },
        { status: 503 },
      );
    }

    const session = await auth();
    const userId = session?.user?.id;
    const rateKey = userId
      ? `concierge:user:${userId}`
      : `concierge:ip:${getClientKey(req)}`;

    const limit = checkRateLimit(rateKey, RATE_LIMIT, RATE_WINDOW_MS);

    if (!limit.allowed) {
      return NextResponse.json(
        { error: "Too many questions. Please wait a bit and try again." },
        {
          status: 429,
          headers: { "Retry-After": String(limit.retryAfterSeconds) },
        },
      );
    }

    const body = await req.json().catch(() => null);
    const parsed = conciergeRequestSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid request." },
        { status: 400 },
      );
    }

    const cars = await getAvailableCars();

    let tier: string | null = null;

    if (userId) {
      await connectToDB();

      const profile = await User.findById(userId)
        .select("experienceTier")
        .lean<{ experienceTier?: string } | null>();

      tier = profile?.experienceTier ?? null;
    }

    const reply = await generateChatReply({
      system: buildConciergePrompt(cars, tier),
      messages: parsed.data.messages,
    });

    const text =
      reply ||
      "I could not come up with an answer this time. Please try again.";

    const mentioned = findMentionedCars(text, cars).map((car) => ({
      id: car.id,
      title: `${car.brand} ${car.name}`,
      imageUrl: car.imageUrl.startsWith("data:") ? "" : car.imageUrl,
      pricePerSession: car.pricePerSession,
    }));

    return NextResponse.json({ reply: text, cars: mentioned }, { status: 200 });
  } catch (error) {
    console.error("POST /api/ai/concierge error:", error);
    return NextResponse.json(
      { error: "The assistant could not answer right now. Please try again." },
      { status: 502 },
    );
  }
}
