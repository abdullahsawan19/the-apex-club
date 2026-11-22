import { connectToDB } from "@/lib/db";
import Booking, { type BookingStatus } from "@/models/Booking";
import Car from "@/models/Car";
import BookingsExplorer, { type SerializedBooking } from "./BookingsExplorer";

interface PopulatedCarRef {
  _id: unknown;
  name?: string;
  brand?: string;
  category?: string;
}

function parseSlotEndTime(
  sessionSlot: string,
): { hours: number; minutes: number } | null {
  const parts = sessionSlot.split("-");
  const endPart = (parts[1] ?? parts[0] ?? "").trim();
  const match = endPart.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);

  if (!match) return null;

  let hours = Number(match[1]);
  const minutes = Number(match[2]);
  const period = match[3].toUpperCase();

  if (period === "PM" && hours !== 12) hours += 12;
  if (period === "AM" && hours === 12) hours = 0;

  return { hours, minutes };
}

function isSessionExpired(
  sessionDate: string,
  sessionSlot: string,
  now = new Date(),
): boolean {
  const dateMatch = sessionDate.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!dateMatch) return false;

  const year = Number(dateMatch[1]);
  const month = Number(dateMatch[2]) - 1;
  const day = Number(dateMatch[3]);

  const endTime = parseSlotEndTime(sessionSlot);
  const sessionEnd = endTime
    ? new Date(year, month, day, endTime.hours, endTime.minutes, 0, 0)
    : new Date(year, month, day, 23, 59, 59, 999);

  return now.getTime() > sessionEnd.getTime();
}

export default async function BookingsTableSection() {
  await connectToDB();
  void Car;

  const rawBookings = await Booking.find({})
    .populate("car", "name brand category")
    .sort({ sessionDate: -1, createdAt: -1 })
    .lean();

  const now = new Date();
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

    const shouldMarkCompleted =
      currentStatus !== "Cancelled" &&
      currentStatus !== "Completed" &&
      isSessionExpired(doc.sessionDate, doc.sessionSlot, now);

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
