import { getStripe } from "@/lib/stripe";
import Booking from "@/models/Booking";

export const MAX_PENDING_BOOKINGS_PER_USER = 3;

export async function cancelPendingBooking(
  bookingId: string,
  userId?: string,
): Promise<boolean> {
  const filter: Record<string, unknown> = {
    _id: bookingId,
    status: "Pending",
    paymentStatus: "Unpaid",
  };

  if (userId) filter.user = userId;

  const booking = await Booking.findOneAndUpdate(filter, {
    $set: { status: "Cancelled" },
  }).lean();

  if (!booking) return false;

  if (booking.stripeSessionId) {
    try {
      await getStripe().checkout.sessions.expire(booking.stripeSessionId);
    } catch (error) {
      console.error("Could not expire the Stripe checkout session:", error);
    }
  }

  return true;
}

export async function cancelUserPendingForSlot(
  userId: string,
  sessionDate: string,
  sessionSlot: string,
): Promise<number> {
  const pending = await Booking.find({
    user: userId,
    sessionDate,
    sessionSlot,
    status: "Pending",
    paymentStatus: "Unpaid",
  })
    .select("_id")
    .lean();

  let cancelled = 0;

  for (const item of pending) {
    if (await cancelPendingBooking(String(item._id), userId)) {
      cancelled += 1;
    }
  }

  return cancelled;
}

export async function countUserPendingBookings(
  userId: string,
): Promise<number> {
  return Booking.countDocuments({
    user: userId,
    status: "Pending",
    paymentStatus: "Unpaid",
    expiresAt: { $gt: new Date() },
  });
}
