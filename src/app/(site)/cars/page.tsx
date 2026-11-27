import CarsExplorer from "@/components/cars/CarsExplorer";
import { getAvailableCars } from "@/lib/cars";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Cars",
  description:
    "Browse the Apex Club fleet of classic, sports and supercars and book a one-hour private track session.",
  robots: { index: true, follow: true },
};

export default async function CarsPage() {
  const cars = await getAvailableCars();

  return (
    <div className="mx-auto max-w-7xl space-y-8 py-8">
      <div className="space-y-2">
        <h1 className="text-4xl font-extrabold tracking-tight">Our Fleet</h1>
        <p className="max-w-2xl text-muted-foreground">
          Pick your car, choose a one-hour session and have the whole track to
          yourself.
        </p>
      </div>

      <CarsExplorer cars={cars} />
    </div>
  );
}
