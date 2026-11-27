import { z } from "zod";

export const EXPERIENCE_TIERS = ["Novice", "Intermediate", "Pro"] as const;

export type ExperienceTier = (typeof EXPERIENCE_TIERS)[number];

export const EXPERIENCE_TIER_DESCRIPTIONS: Record<ExperienceTier, string> = {
  Novice: "New to track driving. I want safe, easy-to-drive cars.",
  Intermediate: "I have done some track days and know the basics.",
  Pro: "I drive on track regularly and want the most demanding cars.",
};

export const updateProfileSchema = z.object({
  experienceTier: z.enum(EXPERIENCE_TIERS),
});
