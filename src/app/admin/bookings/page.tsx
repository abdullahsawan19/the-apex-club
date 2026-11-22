import type { Metadata } from "next";
import BookingsTableSection from "@/components/Admin/Bookings/BookingsTableSection";
import { BookingsTableSkeleton } from "@/components/ui/Skeletons";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "Bookings Management | The Apex Club Admin",
  description:
    "Filter track session bookings by date or status, search drivers and vehicles, and inspect schedules.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminBookingsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight">
          Bookings Management
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Filter track sessions by date or status, search drivers and vehicles,
          and inspect schedules.
        </p>
      </div>

      <Suspense fallback={<BookingsTableSkeleton />}>
        <BookingsTableSection />
      </Suspense>
    </div>
  );
}
