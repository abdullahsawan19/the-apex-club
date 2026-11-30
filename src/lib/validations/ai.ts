import { z } from "zod";

export const MAX_CHAT_MESSAGES = 12;
export const MAX_CHAT_MESSAGE_LENGTH = 800;

const chatMessageSchema = z.object({
  role: z.enum(["user", "assistant"]),
  content: z
    .string()
    .trim()
    .min(1, "Message cannot be empty")
    .max(MAX_CHAT_MESSAGE_LENGTH, "Message is too long"),
});

export const chatMessagesSchema = z
  .array(chatMessageSchema)
  .min(1, "At least one message is required")
  .max(MAX_CHAT_MESSAGES, "Too many messages")
  .refine(
    (messages) => messages[messages.length - 1].role === "user",
    "The last message must come from the user",
  );

export const conciergeRequestSchema = z.object({
  messages: chatMessagesSchema,
});

export const lapCoachRequestSchema = z.object({
  bookingId: z.string().regex(/^[a-f\d]{24}$/i, "Invalid booking"),
  lapTime: z.string().trim().min(1, "Lap time is required").max(12),
  messages: chatMessagesSchema,
});

export type ChatTurn = z.infer<typeof chatMessageSchema>;
