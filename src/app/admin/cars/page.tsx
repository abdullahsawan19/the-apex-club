import AddCarSection from "@/components/Admin/cars/AddCarSection";
import FleetList from "@/components/Admin/cars/FleetList";
import { FleetSkeleton } from "@/components/ui/Skeletons";
import type { Metadata } from "next";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "Manage Cars | The Apex Club Admin",
  description:
    "Add new track vehicles, update availability, and manage The Apex Club fleet.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminCarsPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight">Manage Cars</h1>
        <p className="text-muted-foreground mt-1">
          Add new track vehicles and view the current fleet.
        </p>
      </div>

      <AddCarSection />

      <Suspense fallback={<FleetSkeleton />}>
        <FleetList />
      </Suspense>
    </div>
  );
}
