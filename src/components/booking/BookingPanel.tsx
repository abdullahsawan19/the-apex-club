"use client";

import { Button } from "@/components/ui/button";
import { formatPrice } from "@/lib/format";
import { DEFAULT_SESSION_SLOTS } from "@/lib/schedule";
import { addDaysToDateString } from "@/lib/time";
import { CalendarDays, Clock, Loader2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

interface BookingPanelProps {
  carId: string;
  carTitle: string;
  pricePerSession: number;
  today: string;
  maxDays: number;
}

interface Availability {
  date: string;
  slots: string[];
  failed: boolean;
}

interface Selection {
  date: string;
  slot: string;
}

const QUICK_DAYS = 14;

const dayFormatter = new Intl.DateTimeFormat("en-US", {
  weekday: "short",
  month: "short",
  day: "numeric",
  timeZone: "UTC",
});

const longDayFormatter = new Intl.DateTimeFormat("en-US", {
  weekday: "long",
  year: "numeric",
  month: "long",
  day: "numeric",
  timeZone: "UTC",
});

function toUtcDate(dateStr: string): Date {
  return new Date(`${dateStr}T00:00:00Z`);
}

export default function BookingPanel({
  carId,
  carTitle,
  pricePerSession,
  today,
  maxDays,
}: BookingPanelProps) {
  const [selectedDate, setSelectedDate] = useState(today);
  const [selection, setSelection] = useState<Selection | null>(null);
  const [availability, setAvailability] = useState<Availability | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const [isPaying, setIsPaying] = useState(false);

  const quickDays = useMemo(
    () =>
      Array.from({ length: QUICK_DAYS }, (_, index) =>
        addDaysToDateString(today, index),
      ),
    [today],
  );

  const maxDate = addDaysToDateString(today, maxDays);

  useEffect(() => {
    const controller = new AbortController();

    fetch(`/api/cars/${carId}/availability?date=${selectedDate}`, {
      signal: controller.signal,
      cache: "no-store",
    })
      .then(async (res) => {
        if (!res.ok) throw new Error("Failed to load times");
        const data = await res.json();
        setAvailability({
          date: selectedDate,
          slots: data.slots as string[],
          failed: false,
        });
      })
      .catch(() => {
        if (controller.signal.aborted) return;
        setAvailability({ date: selectedDate, slots: [], failed: true });
      });

    return () => controller.abort();
  }, [carId, selectedDate, refreshKey]);

  const current =
    availability && availability.date === selectedDate ? availability : null;
  const isLoading = current === null;
  const availableSlots = current?.slots ?? [];
  const loadFailed = current?.failed ?? false;

  const selectedSlot =
    selection &&
    selection.date === selectedDate &&
    availableSlots.includes(selection.slot)
      ? selection.slot
      : null;

  const handleDateInput = (value: string) => {
    if (!value || value < today || value > maxDate) return;
    setSelectedDate(value);
  };

  const handlePay = async () => {
    if (!selectedSlot) return;

    setIsPaying(true);

    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          carId,
          sessionDate: selectedDate,
          sessionSlot: selectedSlot,
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.url) {
        toast.error(data?.error || "Could not start the payment.");

        if (res.status === 409) {
          setRefreshKey((key) => key + 1);
        }

        setIsPaying(false);
        return;
      }

      window.location.assign(data.url as string);
    } catch {
      toast.error("Network error. Please try again.");
      setIsPaying(false);
    }
  };

  return (
    <div className="space-y-6 rounded-xl border border-border bg-card p-5 md:p-6">
      <section className="space-y-3">
        <h2 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider">
          <CalendarDays className="size-4 text-primary" />
          1. Choose a date
        </h2>

        <div className="apex-scroll-x -mx-5 flex gap-2 overflow-x-auto px-5 pb-3 md:-mx-6 md:px-6">
          {quickDays.map((day) => {
            const active = day === selectedDate;

            return (
              <button
                key={day}
                type="button"
                onClick={() => setSelectedDate(day)}
                aria-pressed={active}
                className={`shrink-0 cursor-pointer rounded-lg border px-3 py-2 text-xs font-semibold transition-colors ${
                  active
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-background hover:bg-muted"
                }`}
              >
                {dayFormatter.format(toUtcDate(day))}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <label
            htmlFor="booking-date"
            className="text-xs text-muted-foreground"
          >
            Or pick another date
          </label>
          <input
            id="booking-date"
            type="date"
            value={selectedDate}
            min={today}
            max={maxDate}
            onChange={(e) => handleDateInput(e.target.value)}
            className="rounded-lg border border-input bg-background px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider">
          <Clock className="size-4 text-primary" />
          2. Choose a time
        </h2>

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {DEFAULT_SESSION_SLOTS.map((slot) => {
            const isAvailable = availableSlots.includes(slot);
            const active = slot === selectedSlot;

            if (isLoading) {
              return (
                <div
                  key={slot}
                  className="h-10 animate-pulse rounded-lg bg-muted/70"
                />
              );
            }

            return (
              <button
                key={slot}
                type="button"
                disabled={!isAvailable}
                onClick={() => setSelection({ date: selectedDate, slot })}
                aria-pressed={active}
                className={`cursor-pointer rounded-lg border px-2 py-2 text-xs font-semibold transition-colors disabled:cursor-not-allowed ${
                  active
                    ? "border-primary bg-primary text-primary-foreground"
                    : isAvailable
                      ? "border-border bg-background hover:bg-muted"
                      : "border-border bg-background line-through opacity-40"
                }`}
              >
                {slot}
              </button>
            );
          })}
        </div>

        {!isLoading && loadFailed && (
          <div className="flex items-center gap-3 text-xs text-destructive">
            <span>Could not load the available times.</span>
            <button
              type="button"
              onClick={() => setRefreshKey((key) => key + 1)}
              className="cursor-pointer font-semibold underline"
            >
              Retry
            </button>
          </div>
        )}

        {!isLoading && !loadFailed && availableSlots.length === 0 && (
          <p className="text-xs text-muted-foreground">
            No sessions are available on this day. Please try another date.
          </p>
        )}
      </section>

      <section className="space-y-3 rounded-lg border border-border bg-background p-4">
        <h2 className="text-sm font-bold uppercase tracking-wider">
          3. Review &amp; pay
        </h2>

        <dl className="space-y-1.5 text-sm">
          <div className="flex justify-between gap-4">
            <dt className="text-muted-foreground">Car</dt>
            <dd className="font-medium">{carTitle}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-muted-foreground">Date</dt>
            <dd className="text-right font-medium">
              {longDayFormatter.format(toUtcDate(selectedDate))}
            </dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-muted-foreground">Time</dt>
            <dd className="font-medium">{selectedSlot ?? "Not selected"}</dd>
          </div>
          <div className="flex justify-between gap-4 border-t border-border pt-2 text-base">
            <dt className="font-semibold">Total</dt>
            <dd className="font-extrabold">{formatPrice(pricePerSession)}</dd>
          </div>
        </dl>

        <Button
          type="button"
          size="lg"
          className="h-11 w-full text-base"
          disabled={!selectedSlot || isPaying}
          onClick={handlePay}
        >
          {isPaying ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              Redirecting to secure checkout...
            </>
          ) : (
            `Continue to payment · ${formatPrice(pricePerSession)}`
          )}
        </Button>

        <p className="text-center text-xs text-muted-foreground">
          You&apos;ll be redirected to Stripe&apos;s secure checkout. Your time
          slot is held for about 30 minutes while you pay. Times are in Cairo
          time.
        </p>
      </section>
    </div>
  );
}
