import { auth } from "@/auth";
import PaymentStatusWatcher from "@/components/payment/PaymentStatusWatcher";
import { Button } from "@/components/ui/button";
import { syncBookingPayment } from "@/lib/booking-payment";
import { connectToDB } from "@/lib/db";
import { formatPrice } from "@/lib/format";
import Booking from "@/models/Booking";
import Car, { type ICar } from "@/models/Car";
import { CheckCircle2, Clock, XCircle } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";

export const metadata: Metadata = {
  title: "Payment",
  robots: { index: false, follow: false },
};

interface PaymentSuccessPageProps {
  searchParams: Promise<{ session_id?: string }>;
}

export default async function PaymentSuccessPage({
  searchParams,
}: PaymentSuccessPageProps) {
  const { session_id: sessionId } = await searchParams;

  if (!sessionId) {
    notFound();
  }

  const session = await auth();

  if (!session?.user) {
    redirect(
      `/login?callbackUrl=${encodeURIComponent(`/payment/success?session_id=${sessionId}`)}`,
    );
  }

  await connectToDB();

  const ownerFilter = { stripeSessionId: sessionId, user: session.user.id };

  let booking = await Booking.findOne(ownerFilter).lean();

  if (!booking) {
    notFound();
  }

  if (booking.status === "Pending") {
    try {
      await syncBookingPayment(sessionId);
    } catch (error) {
      console.error("Could not verify the payment with Stripe:", error);
    }

    booking = await Booking.findOne(ownerFilter).lean();

    if (!booking) {
      notFound();
    }
  }

  const car = await Car.findById(booking.car).lean<ICar | null>();
  const carTitle = car ? `${car.brand} ${car.name}` : "Your track car";
  const bookingId = String(booking._id);

  const isSuccess =
    booking.status === "Confirmed" || booking.status === "Completed";
  const isPending = booking.status === "Pending";

  return (
    <div className="mx-auto max-w-xl space-y-6 py-12 text-center">
      <PaymentStatusWatcher bookingId={bookingId} status={booking.status} />

      {isSuccess && (
        <div className="space-y-2">
          <CheckCircle2 className="mx-auto size-14 text-emerald-500" />
          <h1 className="text-3xl font-extrabold tracking-tight">
            Booking confirmed
          </h1>
          <p className="text-muted-foreground">
            Thank you! Your payment was received. A confirmation email has been
            sent to {booking.customerEmail}.
          </p>
        </div>
      )}

      {isPending && (
        <div className="space-y-2">
          <Clock className="mx-auto size-14 text-amber-500" />
          <h1 className="text-3xl font-extrabold tracking-tight">
            Confirming your payment...
          </h1>
          <p className="text-muted-foreground">
            This usually takes a few seconds. This page updates automatically.
            If you have paid, your booking will be confirmed shortly.
          </p>
        </div>
      )}

      {!isSuccess && !isPending && (
        <div className="space-y-2">
          <XCircle className="mx-auto size-14 text-destructive" />
          <h1 className="text-3xl font-extrabold tracking-tight">
            This booking is not active
          </h1>
          <p className="text-muted-foreground">
            The payment was not completed or the booking expired. You can try
            booking again.
          </p>
        </div>
      )}

      <dl className="space-y-2 rounded-xl border border-border bg-card p-5 text-left text-sm">
        <div className="flex justify-between gap-4">
          <dt className="text-muted-foreground">Car</dt>
          <dd className="font-medium">{carTitle}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-muted-foreground">Date</dt>
          <dd className="font-medium">{booking.sessionDate}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-muted-foreground">Time</dt>
          <dd className="font-medium">{booking.sessionSlot}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-muted-foreground">Total</dt>
          <dd className="font-bold">{formatPrice(booking.totalPrice)}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-muted-foreground">Reference</dt>
          <dd className="font-mono font-medium">
            {bookingId.slice(-8).toUpperCase()}
          </dd>
        </div>
      </dl>

      <div className="flex flex-wrap justify-center gap-3">
        <Button asChild>
          <Link href="/account/bookings">My bookings</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/cars">Browse more cars</Link>
        </Button>
      </div>
    </div>
  );
}
