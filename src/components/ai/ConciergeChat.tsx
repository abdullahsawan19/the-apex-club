"use client";

import ChatPanel, {
  type ChatCar,
  type ChatMessage,
} from "@/components/ai/ChatPanel";
import { MAX_CHAT_MESSAGES } from "@/lib/validations/ai";
import { Sparkles } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

const SUGGESTIONS = [
  "I'm a beginner. Which car should I pick?",
  "Which cars have a manual gearbox?",
  "What is your most powerful car?",
  "Which session is the cheapest?",
];

export default function ConciergeChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const handleSend = async (text: string) => {
    const userMessage: ChatMessage = {
      id: crypto.randomUUID(),
      role: "user",
      content: text,
    };
    const history = [...messages, userMessage];

    setMessages(history);
    setIsLoading(true);

    try {
      const res = await fetch("/api/ai/concierge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: history
            .slice(-MAX_CHAT_MESSAGES)
            .map(({ role, content }) => ({ role, content })),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        toast.error(data?.error || "The assistant could not answer right now.");
        return;
      }

      setMessages((current) => [
        ...current,
        {
          id: crypto.randomUUID(),
          role: "assistant",
          content: data.reply as string,
          cars: data.cars as ChatCar[],
        },
      ]);
    } catch {
      toast.error("Network error. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ChatPanel
      messages={messages}
      isLoading={isLoading}
      onSend={handleSend}
      placeholder="Ask about our cars, levels or which one fits you..."
      suggestions={SUGGESTIONS}
      heightClass="h-[32rem]"
      emptyState={
        <div className="space-y-2">
          <Sparkles className="mx-auto size-8 text-primary" />
          <p className="text-sm font-semibold">How can I help you today?</p>
          <p className="max-w-sm text-xs text-muted-foreground">
            Ask me anything about the cars in our fleet and I&apos;ll help you
            choose the right one for your level.
          </p>
        </div>
      }
    />
  );
}
