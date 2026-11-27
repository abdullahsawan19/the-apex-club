"use client";

import ChatPanel, { type ChatMessage } from "@/components/ai/ChatPanel";
import { Button } from "@/components/ui/button";
import AppSelect from "@/components/ui/select";
import { formatLapTime, parseLapTime } from "@/lib/lap-time";
import { TRACK, type DriverLevel } from "@/lib/track";
import { MAX_CHAT_MESSAGES } from "@/lib/validations/ai";
import { Gauge, Loader2, RotateCcw, Timer } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export interface LapSession {
  id: string;
  label: string;
}

interface AssessmentView {
  level: DriverLevel;
  lapSeconds: number;
  avgSpeedKmh: number;
}

interface ActiveLap {
  bookingId: string;
  lapTime: string;
}

interface LapCoachProps {
  sessions: LapSession[];
}

const LEVEL_STYLES: Record<DriverLevel, string> = {
  Beginner: "border-sky-500/30 bg-sky-500/15 text-sky-400",
  Intermediate: "border-emerald-500/30 bg-emerald-500/15 text-emerald-400",
  Advanced: "border-amber-500/30 bg-amber-500/15 text-amber-400",
  Pro: "border-rose-500/30 bg-rose-500/15 text-rose-400",
};

const FOLLOW_UP_SUGGESTIONS = [
  "How can I improve my corner exits?",
  "What should I focus on next session?",
];

export default function LapCoach({ sessions }: LapCoachProps) {
  const [bookingId, setBookingId] = useState(sessions[0]?.id ?? "");
  const [lapTime, setLapTime] = useState("");
  const [activeLap, setActiveLap] = useState<ActiveLap | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [assessment, setAssessment] = useState<AssessmentView | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const requestReply = async (
    history: ChatMessage[],
    lap: ActiveLap,
  ): Promise<boolean> => {
    setIsLoading(true);

    try {
      const res = await fetch("/api/ai/lap-coach", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bookingId: lap.bookingId,
          lapTime: lap.lapTime,
          messages: history
            .slice(-MAX_CHAT_MESSAGES)
            .map(({ role, content }) => ({ role, content })),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        toast.error(data?.error || "The lap coach could not answer.");
        return false;
      }

      setAssessment(data.assessment as AssessmentView);
      setMessages((current) => [
        ...current,
        {
          id: crypto.randomUUID(),
          role: "assistant",
          content: data.reply as string,
        },
      ]);

      return true;
    } catch {
      toast.error("Network error. Please try again.");
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const handleAnalyze = async () => {
    const seconds = parseLapTime(lapTime);

    if (seconds === null) {
      toast.error("Enter your lap time like 1:23.456");
      return;
    }

    if (seconds < TRACK.minLapSeconds || seconds > TRACK.maxLapSeconds) {
      toast.error("That lap time looks unrealistic for this track.");
      return;
    }

    const lap: ActiveLap = { bookingId, lapTime: lapTime.trim() };
    const firstMessage: ChatMessage = {
      id: crypto.randomUUID(),
      role: "user",
      content: `Please evaluate my lap time of ${formatLapTime(seconds)} and give me practical tips.`,
    };

    setActiveLap(lap);
    setMessages([firstMessage]);
    setAssessment(null);

    const succeeded = await requestReply([firstMessage], lap);

    if (!succeeded) {
      setActiveLap(null);
      setMessages([]);
    }
  };

  const handleFollowUp = async (text: string) => {
    if (!activeLap) return;

    const userMessage: ChatMessage = {
      id: crypto.randomUUID(),
      role: "user",
      content: text,
    };
    const history = [...messages, userMessage];

    setMessages(history);
    await requestReply(history, activeLap);
  };

  const reset = () => {
    setActiveLap(null);
    setMessages([]);
    setAssessment(null);
    setLapTime("");
  };

  if (sessions.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-border bg-card/60 p-6 text-center">
        <Timer className="mx-auto mb-2 size-8 text-muted-foreground" />
        <p className="text-sm font-medium">AI Lap Coach is locked</p>
        <p className="mx-auto mt-1 max-w-md text-xs text-muted-foreground">
          After you complete a paid session you can enter your lap time here and
          get an evaluation of your level with tips for your car.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {!activeLap ? (
        <div className="space-y-4 rounded-xl border border-border bg-card p-5">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-1.5 sm:col-span-2">
              <label
                htmlFor="lap-session"
                className="text-xs font-semibold text-muted-foreground"
              >
                Session
              </label>
              <AppSelect
                id="lap-session"
                value={bookingId}
                onValueChange={setBookingId}
                options={sessions.map((session) => ({
                  value: session.id,
                  label: session.label,
                }))}
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="lap-time"
                className="text-xs font-semibold text-muted-foreground"
              >
                Best lap time
              </label>
              <input
                id="lap-time"
                type="text"
                inputMode="decimal"
                value={lapTime}
                onChange={(e) => setLapTime(e.target.value)}
                placeholder="1:23.456"
                maxLength={12}
                className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-muted-foreground">
              {TRACK.name} is {TRACK.lengthKm} km per lap. Your level is
              estimated from your average speed compared with typical paces for
              the car&apos;s category.
            </p>
            <Button
              type="button"
              onClick={handleAnalyze}
              disabled={!lapTime.trim() || isLoading}
            >
              {isLoading ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Gauge className="size-4" />
              )}
              Analyze my lap
            </Button>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card px-4 py-3">
            <div className="flex flex-wrap items-center gap-3 text-sm">
              <span className="inline-flex items-center gap-1.5 font-semibold">
                <Timer className="size-4 text-primary" />
                {formatLapTime(parseLapTime(activeLap.lapTime) ?? 0)}
              </span>

              {assessment && (
                <>
                  <span className="text-muted-foreground">
                    avg {assessment.avgSpeedKmh} km/h
                  </span>
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-xs font-bold ${LEVEL_STYLES[assessment.level]}`}
                  >
                    {assessment.level}
                  </span>
                </>
              )}
            </div>

            <button
              type="button"
              onClick={reset}
              disabled={isLoading}
              className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground disabled:opacity-50"
            >
              <RotateCcw className="size-3.5" />
              Analyze another lap
            </button>
          </div>

          <ChatPanel
            messages={messages}
            isLoading={isLoading}
            onSend={handleFollowUp}
            placeholder="Ask your coach a follow-up question..."
            emptyState={null}
            suggestions={messages.length > 1 ? [] : FOLLOW_UP_SUGGESTIONS}
            heightClass="h-80"
          />
        </div>
      )}
    </div>
  );
}
