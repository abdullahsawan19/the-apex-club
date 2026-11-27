import ConciergeChat from "@/components/ai/ConciergeChat";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "AI Track Concierge",
  description:
    "Ask our AI concierge about the Apex Club cars and get a recommendation that matches your driving level.",
  robots: { index: true, follow: true },
};

export default function AiSuggestionPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6 py-8">
      <div className="space-y-2">
        <h1 className="text-4xl font-extrabold tracking-tight">
          AI Track Concierge
        </h1>
        <p className="text-muted-foreground">
          Not sure which car to drive? Tell the concierge about your experience
          and what you are looking for.
        </p>
      </div>

      <ConciergeChat />

      <p className="text-center text-xs text-muted-foreground">
        AI answers are a guide. Always check the car page for current details
        and prices.
      </p>
    </div>
  );
}
