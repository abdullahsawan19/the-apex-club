"use client";

import CarCard from "@/components/cars/CarCard";
import AppSelect from "@/components/ui/select";
import { CAR_CATEGORIES } from "@/lib/validations/car";
import type { PublicCar } from "@/types/car";
import { Search, X } from "lucide-react";
import { useMemo, useState } from "react";

const CATEGORY_FILTERS = ["All", ...CAR_CATEGORIES] as const;

type CategoryFilter = (typeof CATEGORY_FILTERS)[number];
type SortOption = "featured" | "price-low" | "price-high" | "power";

const SORT_OPTIONS = [
  { value: "featured", label: "Sort: Featured" },
  { value: "price-low", label: "Price: Low to High" },
  { value: "price-high", label: "Price: High to Low" },
  { value: "power", label: "Power: Highest First" },
];

interface CarsExplorerProps {
  cars: PublicCar[];
}

export default function CarsExplorer({ cars }: CarsExplorerProps) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<CategoryFilter>("All");
  const [sortBy, setSortBy] = useState<SortOption>("featured");

  const counts = useMemo(() => {
    const result: Record<CategoryFilter, number> = {
      All: cars.length,
      Classic: 0,
      Sports: 0,
      Supercar: 0,
    };

    for (const car of cars) {
      result[car.category] += 1;
    }

    return result;
  }, [cars]);

  const visibleCars = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    const filtered = cars.filter((car) => {
      if (category !== "All" && car.category !== category) return false;
      if (!normalizedQuery) return true;

      return [
        car.brand,
        car.name,
        car.category,
        car.transmission,
        car.driveType,
        `${car.horsepower} hp`,
      ]
        .join(" ")
        .toLowerCase()
        .includes(normalizedQuery);
    });

    if (sortBy === "featured") return filtered;

    return [...filtered].sort((a, b) => {
      if (sortBy === "price-low") return a.pricePerSession - b.pricePerSession;
      if (sortBy === "price-high") return b.pricePerSession - a.pricePerSession;
      return b.horsepower - a.horsepower;
    });
  }, [cars, query, category, sortBy]);

  const hasFilters =
    query.trim().length > 0 || category !== "All" || sortBy !== "featured";

  const resetFilters = () => {
    setQuery("");
    setCategory("All");
    setSortBy("featured");
  };

  if (cars.length === 0) {
    return (
      <div className="flex min-h-[320px] flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-border bg-card/60 p-8 text-center">
        <p className="text-sm font-medium">No cars are available right now.</p>
        <p className="max-w-md text-xs text-muted-foreground">
          Our fleet is being prepared. Please check back soon.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by brand, name, power, transmission..."
            aria-label="Search cars"
            className="w-full rounded-xl border border-input bg-background py-2.5 pl-10 pr-9 text-sm transition-all focus:outline-none focus:ring-2 focus:ring-primary"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-muted-foreground hover:text-foreground"
            >
              <X className="size-4" />
            </button>
          )}
        </div>

        <div className="md:w-60">
          <AppSelect
            value={sortBy}
            onValueChange={(value) => setSortBy(value as SortOption)}
            ariaLabel="Sort cars"
            options={SORT_OPTIONS}
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex flex-wrap items-center gap-1.5 rounded-xl border border-border bg-muted/70 p-1">
          {CATEGORY_FILTERS.map((filter) => {
            const active = category === filter;

            return (
              <button
                key={filter}
                type="button"
                onClick={() => setCategory(filter)}
                aria-pressed={active}
                className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold transition-all duration-200 ${
                  active
                    ? "bg-background text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {filter}
                <span className="ml-1.5 text-[10px] opacity-70">
                  {counts[filter]}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-3">
          <p className="text-xs text-muted-foreground">
            Showing {visibleCars.length} of {cars.length}{" "}
            {cars.length === 1 ? "car" : "cars"}
          </p>
          {hasFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-muted px-3 py-1.5 text-xs font-medium transition-colors hover:bg-muted/80"
            >
              <X className="size-3.5" />
              Reset
            </button>
          )}
        </div>
      </div>

      {visibleCars.length === 0 ? (
        <div className="flex min-h-[260px] flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-border bg-card/60 p-8 text-center">
          <p className="text-sm font-medium">No cars match your filters.</p>
          <p className="max-w-md text-xs text-muted-foreground">
            Try a different keyword or reset the filters.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {visibleCars.map((car, index) => (
            <CarCard key={car.id} car={car} priority={index < 3} />
          ))}
        </div>
      )}
    </div>
  );
}
