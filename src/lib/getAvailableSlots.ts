import { DEFAULT_SESSION_SLOTS, type SessionSlot } from "@/lib/schedule";
import { getTrackNow } from "@/lib/time";

export interface BlockedScheduleInput {
  date: string;
  carId: string | null;
  slots: string[];
}

export interface BookedSlotInput {
  carId?: string;
  sessionDate: string;
  sessionSlot: string;
  status: "Pending" | "Confirmed" | "Completed" | "Cancelled";
}

function getTodayDateString(now = new Date()): string {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function parseSlotStartMinutes(slot: string): number | null {
  const startPart = (slot.split("-")[0] ?? "").trim();
  const match = startPart.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (!match) return null;

  let hours = Number(match[1]);
  const minutes = Number(match[2]);
  const period = match[3].toUpperCase();

  if (period === "PM" && hours !== 12) hours += 12;
  if (period === "AM" && hours === 12) hours = 0;

  return hours * 60 + minutes;
}

export function getAvailableSlots(params: {
  carId: string;
  date: string;
  blockedDates: BlockedScheduleInput[];
  existingBookings: BookedSlotInput[];
  now?: Date;
}): SessionSlot[] {
  const {
    carId,
    date,
    blockedDates,
    existingBookings,
    now = new Date(),
  } = params;

  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return [];
  }

  const todayStr = getTodayDateString(now);

  if (date < todayStr) {
    return [];
  }

  const relevantBlocks = blockedDates.filter(
    (b) => b.date === date && (b.carId === null || b.carId === carId),
  );

  const hasFullDayBlock = relevantBlocks.some((b) => b.slots.length === 0);
  if (hasFullDayBlock) {
    return [];
  }

  const blockedSlotSet = new Set<string>();
  for (const block of relevantBlocks) {
    for (const slot of block.slots) {
      blockedSlotSet.add(slot);
    }
  }

  const bookedSlotSet = new Set<string>();
  for (const booking of existingBookings) {
    if (booking.sessionDate === date && booking.status !== "Cancelled") {
      bookedSlotSet.add(booking.sessionSlot);
    }
  }

  const currentMinutes = now.getHours() * 60 + now.getMinutes();

  return DEFAULT_SESSION_SLOTS.filter((slot) => {
    if (blockedSlotSet.has(slot)) return false;
    if (bookedSlotSet.has(slot)) return false;

    if (date === todayStr) {
      const startMins = parseSlotStartMinutes(slot);
      if (startMins !== null && startMins <= currentMinutes) {
        return false;
      }
    }

    return true;
  });
}

export interface BlockedScheduleInput {
  date: string;
  carId: string | null;
  slots: string[];
}

export interface BookedSlotInput {
  carId?: string;
  sessionDate: string;
  sessionSlot: string;
  status: "Pending" | "Confirmed" | "Completed" | "Cancelled";
}

function parseSlotStartMinutes(slot: string): number | null {
  const startPart = (slot.split("-")[0] ?? "").trim();
  const match = startPart.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (!match) return null;

  let hours = Number(match[1]);
  const minutes = Number(match[2]);
  const period = match[3].toUpperCase();

  if (period === "PM" && hours !== 12) hours += 12;
  if (period === "AM" && hours === 12) hours = 0;

  return hours * 60 + minutes;
}

/**
 * The track hosts ONE car per hour: any active booking on a slot
 * (for any car) makes that slot unavailable for everyone.
 * Blocks can still target a specific car or the entire track.
 */
export function getAvailableSlots(params: {
  carId: string;
  date: string;
  blockedDates: BlockedScheduleInput[];
  existingBookings: BookedSlotInput[];
  now?: Date;
}): SessionSlot[] {
  const {
    carId,
    date,
    blockedDates,
    existingBookings,
    now = new Date(),
  } = params;

  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return [];
  }

  const { dateStr: todayStr, minutes: currentMinutes } = getTrackNow(now);

  if (date < todayStr) {
    return [];
  }

  const relevantBlocks = blockedDates.filter(
    (b) => b.date === date && (b.carId === null || b.carId === carId),
  );

  const hasFullDayBlock = relevantBlocks.some((b) => b.slots.length === 0);
  if (hasFullDayBlock) {
    return [];
  }

  const blockedSlotSet = new Set<string>();
  for (const block of relevantBlocks) {
    for (const slot of block.slots) {
      blockedSlotSet.add(slot);
    }
  }

  const bookedSlotSet = new Set<string>();
  for (const booking of existingBookings) {
    if (booking.sessionDate === date && booking.status !== "Cancelled") {
      bookedSlotSet.add(booking.sessionSlot);
    }
  }

  return DEFAULT_SESSION_SLOTS.filter((slot) => {
    if (blockedSlotSet.has(slot)) return false;
    if (bookedSlotSet.has(slot)) return false;

    if (date === todayStr) {
      const startMins = parseSlotStartMinutes(slot);
      if (startMins !== null && startMins <= currentMinutes) {
        return false;
      }
    }

    return true;
  });
}
