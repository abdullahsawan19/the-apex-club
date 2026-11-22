"use client";

import type { BookingStatus } from "@/models/Booking";
import { ArrowUpDown, Calendar, Search, X } from "lucide-react";

export type BookingSortOption =
  "newest" | "oldest" | "price-high" | "price-low";

interface BookingsFiltersBarProps {
  searchQuery: string;
  onSearchChange: (val: string) => void;
  selectedDate: string;
  onDateChange: (val: string) => void;
  statusFilter: "All" | BookingStatus;
  onStatusChange: (val: "All" | BookingStatus) => void;
  sortBy: BookingSortOption;
  onSortChange: (val: BookingSortOption) => void;
  hasActiveFilters: boolean;
  onReset: () => void;
}

const STATUS_TABS: ("All" | BookingStatus)[] = [
  "All",
  "Confirmed",
  "Pending",
  "Completed",
  "Cancelled",
];

export default function BookingsFiltersBar({
  searchQuery,
  onSearchChange,
  selectedDate,
  onDateChange,
  statusFilter,
  onStatusChange,
  sortBy,
  onSortChange,
  hasActiveFilters,
  onReset,
}: BookingsFiltersBarProps) {
  return (
    <div className="space-y-3">
      {hasActiveFilters && (
        <div className="flex justify-end">
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-muted hover:bg-muted/80 text-foreground transition-colors cursor-pointer"
          >
            <X className="size-3.5" />
            <span>Reset Filters</span>
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
        <div className="relative md:col-span-5">
          <Search className="size-4 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search driver, email, car, slot, status..."
            className="w-full pl-10 pr-9 py-2.5 rounded-xl bg-background border border-input text-sm focus:outline-none focus:ring-2 focus:ring-primary transition-all"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              aria-label="Clear search"
              className="text-muted-foreground hover:text-foreground absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer"
            >
              <X className="size-4" />
            </button>
          )}
        </div>

        <div className="relative md:col-span-4 flex items-center gap-2">
          <div className="relative flex-1">
            <Calendar className="size-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => onDateChange(e.target.value)}
              aria-label="Filter by session date"
              className="w-full pl-10 pr-3 py-2.5 rounded-xl bg-background border border-input text-sm focus:outline-none focus:ring-2 focus:ring-primary transition-all"
            />
          </div>
          {selectedDate && (
            <button
              type="button"
              onClick={() => onDateChange("")}
              title="Clear date filter"
              className="p-2.5 rounded-xl border border-border bg-muted/60 hover:bg-muted text-muted-foreground hover:text-foreground cursor-pointer"
            >
              <X className="size-4" />
            </button>
          )}
        </div>

        <div className="relative md:col-span-3">
          <ArrowUpDown className="size-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <select
            value={sortBy}
            onChange={(e) => onSortChange(e.target.value as BookingSortOption)}
            aria-label="Sort bookings"
            className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-background border border-input text-sm focus:outline-none focus:ring-2 focus:ring-primary transition-all"
          >
            <option value="newest">Date: Newest First</option>
            <option value="oldest">Date: Oldest First</option>
            <option value="price-high">Price: High to Low</option>
            <option value="price-low">Price: Low to High</option>
          </select>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-xl bg-muted/70 border border-border w-fit">
        {STATUS_TABS.map((tab) => {
          const active = statusFilter === tab;
          return (
            <button
              key={tab}
              type="button"
              onClick={() => onStatusChange(tab)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200 cursor-pointer ${
                active
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {tab}
            </button>
          );
        })}
      </div>
    </div>
  );
}
