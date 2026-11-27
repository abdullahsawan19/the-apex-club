"use client";

import type {
  CarCategory,
  CarDriveType,
  CarTransmission,
} from "@/lib/validations/car";
import { CarFront, Search, X } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";

export interface SerializedCar {
  id: string;
  slug: string;
  name: string;
  brand: string;
  horsepower: number;
  transmission: CarTransmission;
  driveType: CarDriveType;
  pricePerSession: number;
  category: CarCategory;
  imageUrl: string;
  isAvailable: boolean;
}

type AvailabilityFilter = "all" | "available" | "unavailable";

interface FleetExplorerProps {
  cars: SerializedCar[];
}

export default function FleetExplorer({ cars }: FleetExplorerProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [availability, setAvailability] = useState<AvailabilityFilter>("all");

  const filteredCars = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();

    return cars.filter((car) => {
      const matchesAvailability =
        availability === "all"
          ? true
          : availability === "available"
            ? car.isAvailable
            : !car.isAvailable;

      if (!matchesAvailability) return false;
      if (!normalizedQuery) return true;

      const searchableFields = [
        car.name,
        car.brand,
        car.category,
        car.transmission,
        car.driveType,
        String(car.horsepower),
        `${car.horsepower} hp`,
        String(car.pricePerSession),
        `$${car.pricePerSession}`,
        car.isAvailable ? "available" : "unavailable",
      ]
        .join(" ")
        .toLowerCase();

      return searchableFields.includes(normalizedQuery);
    });
  }, [cars, searchQuery, availability]);

  const hasActiveFilters =
    searchQuery.trim().length > 0 || availability !== "all";

  const clearFilters = () => {
    setSearchQuery("");
    setAvailability("all");
  };

  return (
    <div className="w-full p-6 bg-card border border-border rounded-xl shadow-sm space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <h2 className="text-xl font-bold">Current Fleet</h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            Showing {filteredCars.length} of {cars.length}{" "}
            {cars.length === 1 ? "vehicle" : "vehicles"}
          </p>
        </div>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={clearFilters}
            className="inline-flex items-center gap-1.5 self-start sm:self-auto px-3 py-1.5 rounded-lg text-xs font-medium bg-muted hover:bg-muted/80 text-foreground transition-colors cursor-pointer"
          >
            <X className="size-3.5" />
            <span>Reset Filters</span>
          </button>
        )}
      </div>

      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        <div className="relative flex-1">
          <Search className="size-4 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by name, brand, HP, category, transmission, price..."
            className="w-full pl-10 pr-9 py-2.5 rounded-xl bg-background border border-input text-sm focus:outline-none focus:ring-2 focus:ring-primary transition-all"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              aria-label="Clear search"
              className="text-muted-foreground hover:text-foreground absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer"
            >
              <X className="size-4" />
            </button>
          )}
        </div>

        <div className="inline-flex items-center p-1 rounded-xl bg-muted/70 border border-border self-start md:self-auto">
          {(
            [
              { key: "all", label: "All" },
              { key: "available", label: "Available" },
              { key: "unavailable", label: "Unavailable" },
            ] as const
          ).map((tab) => {
            const active = availability === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setAvailability(tab.key)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200 cursor-pointer ${
                  active
                    ? "bg-background text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {cars.length === 0 ? (
        <div className="w-full min-h-[280px] p-8 rounded-xl border border-dashed border-border bg-background/60 flex flex-col items-center justify-center text-center space-y-2">
          <p className="text-sm font-medium">No vehicles added yet.</p>
          <p className="text-xs text-muted-foreground max-w-md">
            Click &quot;Add New Car&quot; above to add your first vehicle to the
            fleet.
          </p>
        </div>
      ) : (
        <div className="w-full grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 min-h-[340px]">
          {filteredCars.length === 0 ? (
            <div className="col-span-full w-full min-h-[340px] p-8 rounded-xl border border-dashed border-border bg-background/60 flex flex-col items-center justify-center text-center space-y-2">
              <p className="text-sm font-medium">No matching vehicles found.</p>
              <p className="text-xs text-muted-foreground max-w-md">
                Try another keyword (like brand, name, or horsepower) or switch
                the availability filter.
              </p>
            </div>
          ) : (
            filteredCars.map((car) => (
              <div
                key={car.id}
                className="rounded-xl border border-border bg-background overflow-hidden flex flex-col justify-between transition-colors hover:border-primary/40"
              >
                <div>
                  <div className="relative h-44 w-full bg-muted overflow-hidden border-b border-border">
                    {car.imageUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={car.imageUrl}
                        alt={`${car.brand} ${car.name}`}
                        className="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
                      />
                    ) : (
                      <div className="h-full w-full flex items-center justify-center text-muted-foreground">
                        <CarFront className="size-8" />
                      </div>
                    )}

                    <span
                      className={`absolute top-2.5 right-2.5 text-xs font-semibold px-2.5 py-0.5 rounded-full backdrop-blur-sm ${
                        car.isAvailable
                          ? "bg-emerald-500/20 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30"
                          : "bg-amber-500/20 text-amber-700 dark:text-amber-400 border border-amber-500/30"
                      }`}
                    >
                      {car.isAvailable ? "Available" : "Unavailable"}
                    </span>
                  </div>

                  <div className="p-4 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-muted text-muted-foreground">
                        {car.category}
                      </span>
                      <span className="text-xs font-semibold text-foreground">
                        ${car.pricePerSession}/session
                      </span>
                    </div>

                    <h3 className="font-bold text-lg leading-snug">
                      {car.brand} {car.name}
                    </h3>
                    <p className="text-xs text-muted-foreground">
                      {car.horsepower} HP • {car.transmission} •{" "}
                      {car.driveType}{" "}
                    </p>
                  </div>
                </div>

                <div className="px-4 py-3 border-t border-border flex items-center justify-between text-sm bg-muted/20">
                  <Link
                    href={`/admin/cars/${car.id}`}
                    className="text-primary hover:underline font-medium"
                  >
                    Edit / Delete →
                  </Link>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
