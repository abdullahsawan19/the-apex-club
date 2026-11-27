import { auth } from "@/auth";
import LapCoach, { type LapSession } from "@/components/account/LapCoach";
import PendingActions from "@/components/account/PendingActions";
import CarImage from "@/components/cars/CarImage";
import { Button } from "@/components/ui/button";
import { reconcilePendingPayments } from "@/lib/booking-payment";
import {
  isSessionFinished,
  releaseExpiredPendingBookings,
} from "@/lib/bookings";
import { connectToDB } from "@/lib/db";
import { formatPrice } from "@/lib/format";
import { TRACK_TZ } from "@/lib/time";
import Booking, {
  type BookingStatus,
  type PaymentStatus,
} from "@/models/Booking";
import Car from "@/models/Car";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

export const metadata: Metadata = {
  title: "My Bookings",
  robots: { index: false, follow: false },
};

interface PopulatedCar {
  _id: unknown;
  name?: string;
  brand?: string;
  imageUrl?: string;
}

interface AccountBooking {
  id: string;
  carId: string;
  carTitle: string;
  imageUrl: string;
  sessionDate: string;
  sessionSlot: string;
  totalPrice: number;
  status: BookingStatus;
  paymentStatus: PaymentStatus;
  holdUntil: string | null;
}

const STATUS_STYLES: Record<BookingStatus, string> = {
  Confirmed:
    "border-emerald-500/30 bg-emerald-500/15 text-emerald-700 dark:text-emerald-400",
  Pending:
    "border-amber-500/30 bg-amber-500/15 text-amber-700 dark:text-amber-400",
  Completed: "border-sky-500/30 bg-sky-500/15 text-sky-700 dark:text-sky-400",
  Cancelled:
    "border-rose-500/30 bg-rose-500/15 text-rose-700 dark:text-rose-400",
};

const PAYMENT_STYLES: Record<PaymentStatus, string> = {
  Paid: "text-emerald-700 dark:text-emerald-400",
  Unpaid: "text-amber-700 dark:text-amber-400",
  Refunded: "text-sky-700 dark:text-sky-400",
};

const holdFormatter = new Intl.DateTimeFormat("en-US", {
  hour: "numeric",
  minute: "2-digit",
  timeZone: TRACK_TZ,
});

function BookingRow({ booking }: { booking: AccountBooking }) {
  return (
    <li className="rounded-xl border border-border bg-card p-4">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <div className="relative h-20 w-full shrink-0 overflow-hidden rounded-lg bg-muted sm:w-32">
          <CarImage src={booking.imageUrl} alt="" sizes="128px" />
        </div>

        <div className="min-w-0 flex-1 space-y-1">
          {booking.carId ? (
            <Link
              href={`/cars/${booking.carId}`}
              className="block truncate font-bold hover:underline"
            >
              {booking.carTitle}
            </Link>
          ) : (
            <p className="truncate font-bold">{booking.carTitle}</p>
          )}
          <p className="text-sm text-muted-foreground">
            {booking.sessionDate} · {booking.sessionSlot}
          </p>
          <p className="font-mono text-xs text-muted-foreground">
            Ref {booking.id.slice(-8).toUpperCase()}
          </p>
        </div>

        <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end sm:justify-center">
          <span
            className={`rounded-full border px-2.5 py-0.5 text-xs font-bold ${STATUS_STYLES[booking.status]}`}
          >
            {booking.status}
          </span>
          <div className="text-right">
            <p className="font-extrabold">{formatPrice(booking.totalPrice)}</p>
            <p
              className={`text-xs font-medium ${PAYMENT_STYLES[booking.paymentStatus]}`}
            >
              {booking.paymentStatus}
            </p>
          </div>
        </div>
      </div>

      {booking.status === "Pending" && booking.holdUntil && (
        <PendingActions bookingId={booking.id} holdUntil={booking.holdUntil} />
      )}
    </li>
  );
}

export default async function AccountBookingsPage() {
  const session = await auth();

  if (!session?.user?.id) {
    redirect(`/login?callbackUrl=${encodeURIComponent("/account/bookings")}`);
  }

  await connectToDB();
  void Car;
  await reconcilePendingPayments(session.user.id);
  await releaseExpiredPendingBookings();

  const rawBookings = await Booking.find({ user: session.user.id })
    .populate("car", "name brand imageUrl")
    .sort({ sessionDate: -1, createdAt: -1 })
    .lean();

  const bookings: AccountBooking[] = rawBookings.map((doc) => {
    const car =
      doc.car && typeof doc.car === "object" ? (doc.car as PopulatedCar) : null;

    const finished = isSessionFinished(doc.sessionDate, doc.sessionSlot);
    const rawStatus = doc.status as BookingStatus;
    const status: BookingStatus =
      rawStatus === "Confirmed" && finished ? "Completed" : rawStatus;

    const imageUrl = car?.imageUrl ?? "";

    return {
      id: String(doc._id),
      carId: car?._id ? String(car._id) : "",
      carTitle:
        car?.brand || car?.name
          ? `${car.brand ?? ""} ${car.name ?? ""}`.trim()
          : "Track car",
      imageUrl: imageUrl.startsWith("data:") ? "" : imageUrl,
      sessionDate: doc.sessionDate,
      sessionSlot: doc.sessionSlot,
      totalPrice: Number(doc.totalPrice) || 0,
      status,
      paymentStatus:
        (doc.paymentStatus as PaymentStatus | undefined) ?? "Unpaid",
      holdUntil: doc.expiresAt ? holdFormatter.format(doc.expiresAt) : null,
    };
  });

  const upcoming = bookings
    .filter((b) => b.status === "Pending" || b.status === "Confirmed")
    .sort((a, b) => a.sessionDate.localeCompare(b.sessionDate));

  const history = bookings.filter(
    (b) => b.status === "Completed" || b.status === "Cancelled",
  );

  const lapSessions: LapSession[] = bookings
    .filter((b) => b.status === "Completed" && b.paymentStatus === "Paid")
    .map((b) => ({
      id: b.id,
      label: `${b.carTitle} · ${b.sessionDate} · ${b.sessionSlot}`,
    }));

  const completedCount = bookings.filter(
    (b) => b.status === "Completed",
  ).length;
  const totalSpent = bookings
    .filter((b) => b.paymentStatus === "Paid")
    .reduce((sum, b) => sum + b.totalPrice, 0);

  if (bookings.length === 0) {
    return (
      <div className="flex min-h-[300px] flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-border bg-card/60 p-8 text-center">
        <p className="text-sm font-medium">You have no bookings yet.</p>
        <p className="max-w-md text-xs text-muted-foreground">
          Pick a car and book your first one-hour session on the track.
        </p>
        <Button asChild>
          <Link href="/cars">Browse cars</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-10">
      <dl className="grid grid-cols-3 gap-3">
        <div className="rounded-xl border border-border bg-card p-4">
          <dt className="text-xs text-muted-foreground">Completed</dt>
          <dd className="mt-1 text-2xl font-extrabold">{completedCount}</dd>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <dt className="text-xs text-muted-foreground">Upcoming</dt>
          <dd className="mt-1 text-2xl font-extrabold">{upcoming.length}</dd>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <dt className="text-xs text-muted-foreground">Total paid</dt>
          <dd className="mt-1 text-2xl font-extrabold">
            {formatPrice(totalSpent)}
          </dd>
        </div>
      </dl>

      <section className="space-y-3">
        <h2 className="text-xl font-bold">Upcoming sessions</h2>
        {upcoming.length === 0 ? (
          <p className="rounded-xl border border-dashed border-border bg-card/60 p-6 text-center text-sm text-muted-foreground">
            No upcoming sessions.{" "}
            <Link
              href="/cars"
              className="font-medium text-primary hover:underline"
            >
              Book one now
            </Link>
            .
          </p>
        ) : (
          <ul className="space-y-3">
            {upcoming.map((booking) => (
              <BookingRow key={booking.id} booking={booking} />
            ))}
          </ul>
        )}
      </section>

      <section className="space-y-3">
        <div>
          <h2 className="text-xl font-bold">AI Lap Coach</h2>
          <p className="text-sm text-muted-foreground">
            Enter your lap time after a paid session to get your estimated level
            and tips for the car you drove.
          </p>
        </div>
        <LapCoach sessions={lapSessions} />
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-bold">History</h2>
        {history.length === 0 ? (
          <p className="rounded-xl border border-dashed border-border bg-card/60 p-6 text-center text-sm text-muted-foreground">
            Your completed and cancelled sessions will appear here.
          </p>
        ) : (
          <ul className="space-y-3">
            {history.map((booking) => (
              <BookingRow key={booking.id} booking={booking} />
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
