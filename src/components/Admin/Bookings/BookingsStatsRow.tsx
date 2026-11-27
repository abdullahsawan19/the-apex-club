"use client";

import type { BookingStatus } from "@/models/Booking";
import { CalendarCheck2, CheckCircle2, Clock, Layers } from "lucide-react";
import React from "react";
import type { SerializedBooking } from "./BookingsExplorer";

interface BookingsStatsRowProps {
  bookings: SerializedBooking[];
  activeStatus: "All" | BookingStatus;
  onSelectStatus: (status: "All" | BookingStatus) => void;
}

export default function BookingsStatsRow({
  bookings,
  activeStatus,
  onSelectStatus,
}: BookingsStatsRowProps) {
  const totalCount = bookings.length;
  const confirmedCount = bookings.filter(
    (b) => b.status === "Confirmed",
  ).length;
  const pendingCount = bookings.filter((b) => b.status === "Pending").length;
  const completedCount = bookings.filter(
    (b) => b.status === "Completed",
  ).length;

  const cards: {
    key: "All" | BookingStatus;
    label: string;
    value: number;
    icon: React.ComponentType<{ className?: string }>;
    accentClass: string;
  }[] = [
    {
      key: "All",
      label: "Total Bookings",
      value: totalCount,
      icon: Layers,
      accentClass: "text-primary bg-primary/10 border-primary/20",
    },
    {
      key: "Confirmed",
      label: "Confirmed",
      value: confirmedCount,
      icon: CalendarCheck2,
      accentClass:
        "text-emerald-700 dark:text-emerald-400 bg-emerald-500/10 border-emerald-500/25",
    },
    {
      key: "Pending",
      label: "Pending",
      value: pendingCount,
      icon: Clock,
      accentClass:
        "text-amber-700 dark:text-amber-400 bg-amber-500/10 border-amber-500/25",
    },
    {
      key: "Completed",
      label: "Completed",
      value: completedCount,
      icon: CheckCircle2,
      accentClass:
        "text-sky-700 dark:text-sky-400 bg-sky-500/10 border-sky-500/25",
    },
  ];

  return (
    <div className="w-full grid grid-cols-2 lg:grid-cols-4 gap-3">
      {cards.map((card) => {
        const Icon = card.icon;
        const isSelected = activeStatus === card.key;

        return (
          <button
            key={card.key}
            type="button"
            onClick={() => onSelectStatus(card.key)}
            className={`p-4 rounded-xl border text-left transition-all cursor-pointer flex items-center justify-between gap-3 ${
              isSelected
                ? "bg-muted/70 border-primary/50 shadow-sm"
                : "bg-background border-border hover:bg-muted/30"
            }`}
          >
            <div>
              <p className="text-xs font-medium text-muted-foreground">
                {card.label}
              </p>
              <p className="text-2xl font-extrabold tracking-tight mt-1">
                {card.value}
              </p>
            </div>
            <div
              className={`size-10 rounded-xl border flex items-center justify-center shrink-0 ${card.accentClass}`}
            >
              <Icon className="size-5" />
            </div>
          </button>
        );
      })}
    </div>
  );
}
