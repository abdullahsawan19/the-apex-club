import { releaseExpiredPendingBookings } from "@/lib/bookings";
import { connectToDB } from "@/lib/db";
import { formatPrice } from "@/lib/format";
import { getTrackNow } from "@/lib/time";
import Booking from "@/models/Booking";
import Car from "@/models/Car";
import User from "@/models/User";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Admin Overview",
  robots: { index: false, follow: false },
};

interface RevenueRow {
  _id: null;
  total: number;
  count: number;
}

interface TopCarRow {
  _id: unknown;
  bookings: number;
  revenue: number;
}

interface CarNameRow {
  _id: unknown;
  name: string;
  brand: string;
}

export default async function AdminOverviewPage() {
  await connectToDB();
  await releaseExpiredPendingBookings();

  const { dateStr: today } = getTrackNow();

  const [
    totalUsers,
    totalDrivers,
    todaysSessions,
    upcomingSessions,
    pendingPayments,
    revenueRows,
    topCarRows,
  ] = await Promise.all([
    User.countDocuments().catch(() => 0),
    User.countDocuments({ role: "Driver" }).catch(() => 0),
    Booking.countDocuments({
      sessionDate: today,
      status: { $in: ["Confirmed", "Completed"] },
    }).catch(() => 0),
    Booking.countDocuments({
      sessionDate: { $gte: today },
      status: "Confirmed",
    }).catch(() => 0),
    Booking.countDocuments({ status: "Pending" }).catch(() => 0),
    Booking.aggregate<RevenueRow>([
      { $match: { paymentStatus: "Paid" } },
      {
        $group: {
          _id: null,
          total: { $sum: "$totalPrice" },
          count: { $sum: 1 },
        },
      },
    ]).catch((): RevenueRow[] => []),
    Booking.aggregate<TopCarRow>([
      { $match: { status: { $in: ["Confirmed", "Completed"] } } },
      {
        $group: {
          _id: "$car",
          bookings: { $sum: 1 },
          revenue: {
            $sum: {
              $cond: [{ $eq: ["$paymentStatus", "Paid"] }, "$totalPrice", 0],
            },
          },
        },
      },
      { $sort: { bookings: -1, revenue: -1 } },
      { $limit: 5 },
    ]).catch((): TopCarRow[] => []),
  ]);

  const carNames = await Car.find({
    _id: { $in: topCarRows.map((row) => row._id) },
  })
    .select("name brand")
    .lean<CarNameRow[]>();

  const nameById = new Map(
    carNames.map((car) => [String(car._id), `${car.brand} ${car.name}`]),
  );

  const revenue = revenueRows[0]?.total ?? 0;
  const paidCount = revenueRows[0]?.count ?? 0;

  const cards = [
    { label: "Total users", value: String(totalUsers), tone: "text-primary" },
    { label: "Drivers", value: String(totalDrivers), tone: "text-blue-500" },
    {
      label: "Today's sessions",
      value: String(todaysSessions),
      tone: "text-amber-500",
    },
    {
      label: "Upcoming sessions",
      value: String(upcomingSessions),
      tone: "text-emerald-500",
    },
    {
      label: `Revenue (${paidCount} paid)`,
      value: formatPrice(revenue),
      tone: "text-emerald-500",
    },
    {
      label: "Pending payments",
      value: String(pendingPayments),
      tone: "text-rose-500",
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight">
          Admin Overview
        </h1>
        <p className="text-muted-foreground mt-1">
          Monitor revenue, sessions and the most booked cars.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {cards.map((card) => (
          <div
            key={card.label}
            className="p-6 bg-card border border-border rounded-xl shadow-sm"
          >
            <h3 className="text-sm font-medium text-muted-foreground">
              {card.label}
            </h3>
            <p className={`text-3xl font-bold mt-2 ${card.tone}`}>
              {card.value}
            </p>
          </div>
        ))}
      </div>

      <div className="p-6 bg-card border border-border rounded-xl shadow-sm space-y-4">
        <h2 className="text-xl font-semibold">Most booked cars</h2>

        {topCarRows.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No confirmed bookings yet. Rankings appear after the first paid
            booking.
          </p>
        ) : (
          <ol className="divide-y divide-border">
            {topCarRows.map((row, index) => (
              <li
                key={String(row._id)}
                className="flex items-center justify-between gap-4 py-3"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-bold">
                    {index + 1}
                  </span>
                  <span className="truncate font-medium">
                    {nameById.get(String(row._id)) ?? "Deleted car"}
                  </span>
                </div>
                <div className="shrink-0 text-right text-sm">
                  <p className="font-semibold">
                    {row.bookings} {row.bookings === 1 ? "booking" : "bookings"}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {formatPrice(row.revenue)}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        )}
      </div>

      <div className="p-6 bg-card border border-border rounded-xl shadow-sm space-y-4">
        <h2 className="text-xl font-semibold">Quick actions</h2>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/admin/cars"
            className="rounded-lg border border-border bg-background px-4 py-2 text-sm font-medium transition-colors hover:bg-muted"
          >
            Manage cars
          </Link>
          <Link
            href="/admin/bookings"
            className="rounded-lg border border-border bg-background px-4 py-2 text-sm font-medium transition-colors hover:bg-muted"
          >
            Review bookings
          </Link>
          <Link
            href="/admin/calendar"
            className="rounded-lg border border-border bg-background px-4 py-2 text-sm font-medium transition-colors hover:bg-muted"
          >
            Block dates
          </Link>
        </div>
      </div>
    </div>
  );
}
