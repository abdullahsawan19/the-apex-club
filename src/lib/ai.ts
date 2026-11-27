import type { ChatTurn } from "@/lib/validations/ai";
import { google } from "@ai-sdk/google";
import { generateText } from "ai";

const DEFAULT_MODEL = "gemini-2.5-flash";

export function isAiConfigured(): boolean {
  return Boolean(process.env.GOOGLE_GENERATIVE_AI_API_KEY);
}

function dropLeadingAssistantTurns(turns: ChatTurn[]): ChatTurn[] {
  const firstUserIndex = turns.findIndex((turn) => turn.role === "user");

  return firstUserIndex === -1 ? [] : turns.slice(firstUserIndex);
}

export async function generateChatReply(params: {
  system: string;
  messages: ChatTurn[];
}): Promise<string> {
  const messages = dropLeadingAssistantTurns(params.messages);

  const { text } = await generateText({
    model: google(process.env.GEMINI_MODEL || DEFAULT_MODEL),
    system: params.system,
    messages,
    temperature: 0.6,
    maxOutputTokens: 700,
  });

  return text.trim();
}
