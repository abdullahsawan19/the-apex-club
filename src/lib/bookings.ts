import { connectToDB } from "@/lib/db";
import { getAvailableSlots } from "@/lib/getAvailableSlots";
import type { SessionSlot } from "@/lib/schedule";
import { getTrackNow } from "@/lib/time";
import BlockedDate from "@/models/BlockedDate";
import Booking from "@/models/Booking";

export const PENDING_HOLD_MINUTES = 31;

export function getPendingExpiryDate(from = new Date()): Date {
  return new Date(from.getTime() + PENDING_HOLD_MINUTES * 60 * 1000);
}

const PENDING_GRACE_MINUTES = 5;

export async function releaseExpiredPendingBookings(
  now = new Date(),
): Promise<number> {
  const cutoff = new Date(now.getTime() - PENDING_GRACE_MINUTES * 60 * 1000);

  const result = await Booking.updateMany(
    { status: "Pending", expiresAt: { $lt: cutoff } },
    { $set: { status: "Cancelled" } },
  );

  return result.modifiedCount;
}

export async function getAvailableSlotsForCar(
  carId: string,
  date: string,
  userId?: string,
): Promise<SessionSlot[]> {
  await connectToDB();
  await releaseExpiredPendingBookings();

  const bookingFilter: Record<string, unknown> = {
    sessionDate: date,
    status: { $ne: "Cancelled" },
  };

  if (userId) {
    bookingFilter.$nor = [
      { user: userId, status: "Pending", paymentStatus: "Unpaid" },
    ];
  }

  const [blocks, bookings] = await Promise.all([
    BlockedDate.find({
      date,
      $or: [{ car: null }, { car: carId }],
    }).lean(),
    Booking.find(bookingFilter)
      .select("car sessionDate sessionSlot status")
      .lean(),
  ]);

  return getAvailableSlots({
    carId,
    date,
    blockedDates: blocks.map((block) => ({
      date: block.date,
      carId: block.car ? String(block.car) : null,
      slots: Array.isArray(block.slots) ? block.slots : [],
    })),
    existingBookings: bookings.map((booking) => ({
      carId: String(booking.car),
      sessionDate: booking.sessionDate,
      sessionSlot: booking.sessionSlot,
      status: booking.status,
    })),
  });
}

function parseSlotEndMinutes(slot: string): number | null {
  const endPart = (slot.split("-")[1] ?? "").trim();
  const match = endPart.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);

  if (!match) return null;

  let hours = Number(match[1]);
  const minutes = Number(match[2]);
  const period = match[3].toUpperCase();

  if (period === "PM" && hours !== 12) hours += 12;
  if (period === "AM" && hours === 12) hours = 0;

  return hours * 60 + minutes;
}

export function isSessionFinished(
  sessionDate: string,
  sessionSlot: string,
  now = new Date(),
): boolean {
  const { dateStr, minutes } = getTrackNow(now);

  if (sessionDate < dateStr) return true;
  if (sessionDate > dateStr) return false;

  const endMinutes = parseSlotEndMinutes(sessionSlot);

  return endMinutes !== null && minutes >= endMinutes;
}
