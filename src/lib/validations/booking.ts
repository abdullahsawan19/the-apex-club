import { DEFAULT_SESSION_SLOTS } from "@/lib/schedule";
import { isValidDateString } from "@/lib/time";
import { z } from "zod";

export const BOOKING_WINDOW_DAYS = 60;

export const createBookingSchema = z.object({
  carId: z.string().regex(/^[a-f\d]{24}$/i, "Invalid car"),
  sessionDate: z
    .string()
    .refine(isValidDateString, "Date must be a valid YYYY-MM-DD date"),
  sessionSlot: z.enum(DEFAULT_SESSION_SLOTS),
});
