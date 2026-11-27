import {
  isSessionFinished,
  releaseExpiredPendingBookings,
} from "@/lib/bookings";
import { connectToDB } from "@/lib/db";
import Booking, {
  type BookingStatus,
  type PaymentStatus,
} from "@/models/Booking";
import Car from "@/models/Car";
import BookingsExplorer, { type SerializedBooking } from "./BookingsExplorer";

interface PopulatedCarRef {
  _id: unknown;
  name?: string;
  brand?: string;
  category?: string;
}

export default async function BookingsTableSection() {
  await connectToDB();
  void Car;
  await releaseExpiredPendingBookings();

  const rawBookings = await Booking.find({})
    .populate("car", "name brand category")
    .sort({ sessionDate: -1, createdAt: -1 })
    .lean();

  const idsToComplete: string[] = [];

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

    const shouldComplete =
      currentStatus === "Confirmed" &&
      isSessionFinished(doc.sessionDate, doc.sessionSlot);

    if (shouldComplete) {
      idsToComplete.push(bookingId);
    }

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
      status: shouldComplete ? "Completed" : currentStatus,
      paymentStatus:
        (doc.paymentStatus as PaymentStatus | undefined) ?? "Unpaid",
    };
  });

  if (idsToComplete.length > 0) {
    await Booking.updateMany(
      { _id: { $in: idsToComplete }, status: "Confirmed" },
      { $set: { status: "Completed" } },
    );
  }

  return <BookingsExplorer bookings={serialized} pageSize={6} />;
}
