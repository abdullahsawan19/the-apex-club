import { getAppUrl } from "@/lib/app-url";
import { sendEmail } from "@/lib/email";
import { buildBookingConfirmationEmail } from "@/lib/emails/booking-confirmation";
import { getStripe } from "@/lib/stripe";
import Booking from "@/models/Booking";
import Car, { type ICar } from "@/models/Car";
import mongoose from "mongoose";
import type Stripe from "stripe";

export type PaymentSyncResult =
  | "confirmed"
  | "unchanged"
  | "refunded"
  | "closed"
  | "ignored";

function getPaymentIntentId(
  session: Stripe.Checkout.Session,
): string | undefined {
  if (typeof session.payment_intent === "string") {
    return session.payment_intent;
  }

  return session.payment_intent?.id ?? undefined;
}

async function sendConfirmationEmail(bookingId: string): Promise<void> {
  const booking = await Booking.findById(bookingId).lean();

  if (!booking) return;

  const car = await Car.findById(booking.car).lean<ICar | null>();

  const email = buildBookingConfirmationEmail({
    customerName: booking.customerName,
    carTitle: car ? `${car.brand} ${car.name}` : "Your track car",
    sessionDate: booking.sessionDate,
    sessionSlot: booking.sessionSlot,
    totalPrice: booking.totalPrice,
    reference: String(booking._id).slice(-8).toUpperCase(),
    bookingsUrl: `${getAppUrl()}/account/bookings`,
  });

  await sendEmail({
    to: { email: booking.customerEmail, name: booking.customerName },
    subject: email.subject,
    htmlContent: email.htmlContent,
    textContent: email.textContent,
  });
}

export async function confirmPaidSession(
  session: Stripe.Checkout.Session,
): Promise<PaymentSyncResult> {
  const bookingId = session.metadata?.bookingId;

  if (!bookingId || !mongoose.isValidObjectId(bookingId)) {
    console.warn("Stripe session without a valid bookingId:", session.id);
    return "ignored";
  }

  const paymentIntentId = getPaymentIntentId(session);

  const confirmed = await Booking.findOneAndUpdate(
    {
      _id: bookingId,
      stripeSessionId: session.id,
      status: "Pending",
      paymentStatus: "Unpaid",
    },
    {
      $set: {
        status: "Confirmed",
        paymentStatus: "Paid",
        ...(paymentIntentId ? { stripePaymentIntentId: paymentIntentId } : {}),
      },
      $unset: { expiresAt: "" },
    },
    { returnDocument: "after" },
  ).lean();

  if (confirmed) {
    try {
      await sendConfirmationEmail(String(confirmed._id));
    } catch (error) {
      console.error("Failed to send the confirmation email:", error);
    }

    return "confirmed";
  }

  const existing = await Booking.findOne({
    _id: bookingId,
    stripeSessionId: session.id,
  }).lean();

  if (!existing || existing.paymentStatus !== "Unpaid") {
    return "unchanged";
  }

  if (!paymentIntentId) {
    console.error("Paid session without a payment intent:", session.id);
    return "ignored";
  }

  if (existing.status === "Confirmed" || existing.status === "Completed") {
    await Booking.updateOne(
      { _id: existing._id, paymentStatus: "Unpaid" },
      {
        $set: {
          paymentStatus: "Paid",
          stripePaymentIntentId: paymentIntentId,
        },
      },
    );

    return "unchanged";
  }

  await getStripe().refunds.create(
    { payment_intent: paymentIntentId },
    { idempotencyKey: `refund_${session.id}` },
  );

  await Booking.updateOne(
    { _id: existing._id, paymentStatus: "Unpaid" },
    {
      $set: {
        paymentStatus: "Refunded",
        stripePaymentIntentId: paymentIntentId,
      },
    },
  );

  return "refunded";
}

export async function closeUnpaidSession(
  session: Stripe.Checkout.Session,
): Promise<PaymentSyncResult> {
  const bookingId = session.metadata?.bookingId;

  if (!bookingId || !mongoose.isValidObjectId(bookingId)) return "ignored";

  const result = await Booking.updateOne(
    {
      _id: bookingId,
      stripeSessionId: session.id,
      status: "Pending",
      paymentStatus: "Unpaid",
    },
    { $set: { status: "Cancelled" } },
  );

  return result.modifiedCount > 0 ? "closed" : "unchanged";
}

export async function syncBookingPayment(
  stripeSessionId: string,
): Promise<PaymentSyncResult> {
  const session = await getStripe().checkout.sessions.retrieve(stripeSessionId);

  if (session.payment_status === "paid") {
    return confirmPaidSession(session);
  }

  if (session.status === "expired") {
    return closeUnpaidSession(session);
  }

  return "unchanged";
}

export async function reconcilePendingPayments(userId: string): Promise<void> {
  const pending = await Booking.find({
    user: userId,
    status: "Pending",
    paymentStatus: "Unpaid",
    stripeSessionId: { $exists: true },
  })
    .select("stripeSessionId")
    .limit(5)
    .lean();

  await Promise.all(
    pending.map(async (booking) => {
      if (!booking.stripeSessionId) return;

      try {
        await syncBookingPayment(booking.stripeSessionId);
      } catch (error) {
        console.error("Could not sync a pending payment:", error);
      }
    }),
  );
}
