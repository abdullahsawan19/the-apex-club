import { connectToDB } from "@/lib/db";
import { getTrackNow } from "@/lib/time";
import Booking, { type BookingStatus } from "@/models/Booking";
import Car from "@/models/Car";
import BookingsExplorer, { type SerializedBooking } from "./BookingsExplorer";

interface PopulatedCarRef {
  _id: unknown;
  name?: string;
  brand?: string;
  category?: string;
}

function parseSlotEndMinutes(sessionSlot: string): number | null {
  const endPart = (sessionSlot.split("-")[1] ?? "").trim();
  const match = endPart.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (!match) return null;

  let hours = Number(match[1]);
  const minutes = Number(match[2]);
  const period = match[3].toUpperCase();

  if (period === "PM" && hours !== 12) hours += 12;
  if (period === "AM" && hours === 12) hours = 0;

  return hours * 60 + minutes;
}

function isSessionExpired(sessionDate: string, sessionSlot: string): boolean {
  const { dateStr, minutes } = getTrackNow();

  if (sessionDate < dateStr) return true;
  if (sessionDate > dateStr) return false;

  const endMinutes = parseSlotEndMinutes(sessionSlot);
  if (endMinutes === null) return false;

  return minutes >= endMinutes;
}

export default async function BookingsTableSection() {
  await connectToDB();
  void Car;

  const rawBookings = await Booking.find({})
    .populate("car", "name brand category")
    .sort({ sessionDate: -1, createdAt: -1 })
    .lean();

  const expiredIdsToComplete: string[] = [];

  const serialized: SerializedBooking[] = rawBookings.map((doc) => {
    const carRef =
      doc.car && typeof doc.car === "object"
        ? (doc.car as PopulatedCarRef)
        : null;

    const carId = carRef?._id
      ? String(carRef._id)
      : doc.car
        ? String(doc.car)
        : "";

    const carTitle =
      carRef?.brand || carRef?.name
        ? `${carRef.brand ?? ""} ${carRef.name ?? ""}`.trim()
        : "Assigned Vehicle";

    const bookingId = String(doc._id);
    const currentStatus = doc.status as BookingStatus;

    // Only paid/confirmed sessions auto-complete. Pending ones are handled
    // by the payment flow (expiry), not marked as completed.
    const shouldMarkCompleted =
      currentStatus === "Confirmed" &&
      isSessionExpired(doc.sessionDate, doc.sessionSlot);

    if (shouldMarkCompleted) {
      expiredIdsToComplete.push(bookingId);
    }

    const effectiveStatus: BookingStatus = shouldMarkCompleted
      ? "Completed"
      : currentStatus;

    return {
      id: bookingId,
      carId,
      carTitle,
      carCategory: carRef?.category ?? "Track",
      customerName: doc.customerName,
      customerEmail: doc.customerEmail,
      sessionDate: doc.sessionDate,
      sessionSlot: doc.sessionSlot,
      totalPrice: Number(doc.totalPrice) || 0,
      status: effectiveStatus,
    };
  });

  if (expiredIdsToComplete.length > 0) {
    await Booking.updateMany(
      { _id: { $in: expiredIdsToComplete } },
      { $set: { status: "Completed" } },
    );
  }

  return <BookingsExplorer bookings={serialized} pageSize={6} />;
}
