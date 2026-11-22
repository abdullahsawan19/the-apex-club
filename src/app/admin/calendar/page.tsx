import type {
  FleetCarOption,
  SerializedBlockedDate,
} from "@/components/Admin/calendar/BlockedDateForm";
import BlockedDatesManager from "@/components/Admin/calendar/BlockedDatesManager";
import { connectToDB } from "@/lib/db";
import BlockedDate from "@/models/BlockedDate";
import Car from "@/models/Car";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Blocked Dates & Maintenance | The Apex Club Admin",
  description:
    "Block track days or specific session hours for maintenance or private events so drivers cannot book them.",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function AdminBlockedDatesPage() {
  await connectToDB();

  const [rawBlocks, rawCars] = await Promise.all([
    BlockedDate.find({})
      .populate("car", "name brand")
      .sort({ date: 1, createdAt: -1 })
      .lean(),
    Car.find({}).sort({ brand: 1, name: 1 }).lean(),
  ]);

  const initialBlockedDates: SerializedBlockedDate[] = rawBlocks.map((item) => {
    const populatedCar =
      item.car && typeof item.car === "object"
        ? (item.car as { _id?: unknown; name?: string; brand?: string })
        : null;

    return {
      id: String(item._id),
      date: item.date,
      reason: item.reason,
      carId: populatedCar?._id ? String(populatedCar._id) : null,
      carName: populatedCar
        ? `${populatedCar.brand ?? ""} ${populatedCar.name ?? ""}`.trim()
        : null,
      slots: Array.isArray(item.slots) ? item.slots : [],
    };
  });

  const cars: FleetCarOption[] = rawCars.map((c) => ({
    id: String(c._id),
    label: `${c.brand} ${c.name}`.trim(),
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight">
          Blocked Dates &amp; Maintenance
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Manage maintenance days, track events, and unavailable session hours.
        </p>
      </div>

      <BlockedDatesManager
        initialBlockedDates={initialBlockedDates}
        cars={cars}
      />
    </div>
  );
}
