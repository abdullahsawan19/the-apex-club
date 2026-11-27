"use client";

import CarImage from "@/components/cars/CarImage";
import { formatPrice } from "@/lib/format";
import { MAX_CHAT_MESSAGE_LENGTH } from "@/lib/validations/ai";
import { Loader2, SendHorizontal } from "lucide-react";
import Link from "next/link";
import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";

export interface ChatCar {
  id: string;
  title: string;
  imageUrl: string;
  pricePerSession: number;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  cars?: ChatCar[];
}

interface ChatPanelProps {
  messages: ChatMessage[];
  isLoading: boolean;
  onSend: (text: string) => void;
  placeholder: string;
  emptyState: ReactNode;
  suggestions?: string[];
  disabled?: boolean;
  heightClass?: string;
}

export default function ChatPanel({
  messages,
  isLoading,
  onSend,
  placeholder,
  emptyState,
  suggestions = [],
  disabled = false,
  heightClass = "h-[28rem]",
}: ChatPanelProps) {
  const [draft, setDraft] = useState("");
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const list = listRef.current;

    if (!list) return;

    list.scrollTo({ top: list.scrollHeight, behavior: "smooth" });
  }, [messages, isLoading]);

  const submit = (text: string) => {
    const value = text.trim();

    if (!value || isLoading || disabled) return;

    setDraft("");
    onSend(value);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (
      event.key === "Enter" &&
      !event.shiftKey &&
      !event.nativeEvent.isComposing
    ) {
      event.preventDefault();
      submit(draft);
    }
  };

  const isEmpty = messages.length === 0;
  const nearLimit = draft.length > MAX_CHAT_MESSAGE_LENGTH * 0.9;

  return (
    <div className="flex flex-col overflow-hidden rounded-xl border border-border bg-card">
      <div
        ref={listRef}
        role="log"
        aria-live="polite"
        className={`${heightClass} space-y-4 overflow-y-auto p-4`}
      >
        {isEmpty && (
          <div className="flex h-full flex-col items-center justify-center gap-4 text-center">
            {emptyState}

            {suggestions.length > 0 && (
              <div className="flex max-w-xl flex-wrap justify-center gap-2">
                {suggestions.map((suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    onClick={() => submit(suggestion)}
                    disabled={isLoading || disabled}
                    className="cursor-pointer rounded-full border border-border bg-background px-3 py-1.5 text-xs font-medium transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {messages.map((message) => {
          const isUser = message.role === "user";

          return (
            <div
              key={message.id}
              className={`flex flex-col gap-2 ${isUser ? "items-end" : "items-start"}`}
            >
              <div
                className={`max-w-[85%] whitespace-pre-wrap break-words rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                  isUser
                    ? "rounded-br-sm bg-primary text-primary-foreground"
                    : "rounded-bl-sm bg-muted text-foreground"
                }`}
              >
                {message.content}
              </div>

              {!isUser && message.cars && message.cars.length > 0 && (
                <div className="grid w-full max-w-[85%] gap-2 sm:grid-cols-2">
                  {message.cars.map((car) => (
                    <Link
                      key={car.id}
                      href={`/cars/${car.id}`}
                      className="flex items-center gap-3 rounded-lg border border-border bg-background p-2 transition-colors hover:border-primary/50"
                    >
                      <div className="relative h-12 w-20 shrink-0 overflow-hidden rounded-md bg-muted">
                        <CarImage src={car.imageUrl} alt="" sizes="80px" />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-xs font-bold">
                          {car.title}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {formatPrice(car.pricePerSession)} / session
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          );
        })}

        {isLoading && (
          <div className="flex items-start">
            <div className="inline-flex items-center gap-2 rounded-2xl rounded-bl-sm bg-muted px-4 py-2.5 text-sm text-muted-foreground">
              <Loader2 className="size-4 animate-spin" />
              Thinking...
            </div>
          </div>
        )}
      </div>

      <div className="border-t border-border p-3">
        <div className="flex items-end gap-2">
          <textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={handleKeyDown}
            rows={1}
            maxLength={MAX_CHAT_MESSAGE_LENGTH}
            placeholder={placeholder}
            disabled={isLoading || disabled}
            aria-label="Message"
            className="max-h-32 min-h-10 flex-1 resize-none rounded-lg border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary disabled:opacity-50"
          />
          <button
            type="button"
            onClick={() => submit(draft)}
            disabled={!draft.trim() || isLoading || disabled}
            aria-label="Send message"
            className="inline-flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-lg bg-primary text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <SendHorizontal className="size-4" />
          </button>
        </div>

        <p
          className={`mt-1.5 text-right text-[10px] ${
            nearLimit ? "text-destructive" : "text-muted-foreground"
          }`}
        >
          {draft.length} / {MAX_CHAT_MESSAGE_LENGTH}
        </p>
      </div>
    </div>
  );
}
