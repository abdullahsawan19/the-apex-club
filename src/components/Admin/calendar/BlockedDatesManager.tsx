"use client";

import { Calendar, CarFront, Loader2, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import BlockedDateForm, {
  type FleetCarOption,
  type SerializedBlockedDate,
} from "./BlockedDateForm";

interface BlockedDatesManagerProps {
  initialBlockedDates: SerializedBlockedDate[];
  cars: FleetCarOption[];
}

export default function BlockedDatesManager({
  initialBlockedDates,
  cars,
}: BlockedDatesManagerProps) {
  const router = useRouter();
  const [items, setItems] =
    useState<SerializedBlockedDate[]>(initialBlockedDates);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleCreated = (newItem: SerializedBlockedDate) => {
    setItems((prev) =>
      [...prev, newItem].sort((a, b) => a.date.localeCompare(b.date)),
    );
    router.refresh();
  };

  const handleDelete = async (id: string) => {
    setError(null);
    setDeletingId(id);

    try {
      const res = await fetch(
        `/api/blocked-dates?id=${encodeURIComponent(id)}`,
        {
          method: "DELETE",
        },
      );

      const data = await res.json();

      if (!res.ok) {
        setError(data?.error || "Failed to remove blocked schedule.");
        return;
      }

      setItems((prev) => prev.filter((item) => item.id !== id));
      router.refresh();
    } catch {
      setError("Network error while removing blocked schedule.");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="w-full p-6 bg-card border border-border rounded-xl shadow-sm space-y-5">
      <div>
        <h2 className="text-xl font-bold">Blocked Dates &amp; Session Slots</h2>
        <p className="text-xs text-muted-foreground mt-0.5">
          Block track days or specific session hours for maintenance or private
          events so drivers cannot book them.
        </p>
      </div>

      {error && (
        <div className="p-3 rounded-lg border border-destructive/30 bg-destructive/10 text-destructive text-xs font-medium">
          {error}
        </div>
      )}

      <BlockedDateForm cars={cars} onCreated={handleCreated} />

      <div className="w-full min-h-[220px] rounded-xl border border-border bg-background p-4">
        {items.length === 0 ? (
          <div className="h-[188px] flex flex-col items-center justify-center text-center space-y-1">
            <p className="text-sm font-medium">No blocked dates scheduled.</p>
            <p className="text-xs text-muted-foreground">
              All regular track days and session slots are currently open for
              booking.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {items.map((item) => {
              const isFullDay = item.slots.length === 0;
              const isDeleting = deletingId === item.id;

              return (
                <div
                  key={item.id}
                  className="p-4 rounded-xl border border-border bg-card flex items-start justify-between gap-3"
                >
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1 text-xs font-bold px-2.5 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20">
                        <Calendar className="size-3" />
                        {item.date}
                      </span>

                      <span className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-0.5 rounded-full bg-muted text-muted-foreground">
                        <CarFront className="size-3" />
                        {item.carName || "Entire Track"}
                      </span>
                    </div>

                    <p className="text-sm font-semibold text-foreground truncate">
                      {item.reason}
                    </p>

                    <p className="text-xs text-muted-foreground">
                      {isFullDay
                        ? "Full Day Blocked"
                        : `Slots: ${item.slots.join(" • ")}`}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleDelete(item.id)}
                    disabled={isDeleting}
                    title="Remove block"
                    className="p-2 rounded-lg border border-destructive/30 text-destructive hover:bg-destructive/10 disabled:opacity-50 transition-colors shrink-0 cursor-pointer"
                  >
                    {isDeleting ? (
                      <Loader2 className="size-4 animate-spin" />
                    ) : (
                      <Trash2 className="size-4" />
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
