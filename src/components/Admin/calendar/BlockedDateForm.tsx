"use client";

import { DEFAULT_SESSION_SLOTS } from "@/lib/schedule";
import { CalendarOff, Clock, Loader2, Plus } from "lucide-react";
import React, { useState } from "react";

export interface FleetCarOption {
  id: string;
  label: string;
}

export interface SerializedBlockedDate {
  id: string;
  date: string;
  reason: string;
  carId: string | null;
  carName: string | null;
  slots: string[];
}

interface BlockedDateFormProps {
  cars: FleetCarOption[];
  onCreated: (item: SerializedBlockedDate) => void;
}

export default function BlockedDateForm({
  cars,
  onCreated,
}: BlockedDateFormProps) {
  const [date, setDate] = useState("");
  const [reason, setReason] = useState("");
  const [carId, setCarId] = useState<string>("");
  const [blockMode, setBlockMode] = useState<"full-day" | "slots">("full-day");
  const [selectedSlots, setSelectedSlots] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const toggleSlot = (slot: string) => {
    setSelectedSlots((prev) =>
      prev.includes(slot) ? prev.filter((s) => s !== slot) : [...prev, slot],
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!date) {
      setError("Please select a date to block.");
      return;
    }

    if (reason.trim().length < 2) {
      setError("Please enter a reason (at least 2 characters).");
      return;
    }

    if (blockMode === "slots" && selectedSlots.length === 0) {
      setError("Select at least one session slot or switch to Full Day.");
      return;
    }

    setIsSubmitting(true);

    try {
      const res = await fetch("/api/blocked-dates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          date,
          reason: reason.trim(),
          carId: carId || null,
          slots: blockMode === "full-day" ? [] : selectedSlots,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data?.error || "Failed to save blocked schedule.");
        return;
      }

      if (data.blockedDate) {
        onCreated(data.blockedDate as SerializedBlockedDate);
      }

      setDate("");
      setReason("");
      setCarId("");
      setBlockMode("full-day");
      setSelectedSlots([]);
    } catch {
      setError("Network error while saving blocked schedule.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="w-full p-5 rounded-xl border border-border bg-background space-y-4"
    >
      <div className="flex items-center gap-2">
        <CalendarOff className="size-4 text-primary" />
        <h3 className="text-sm font-bold">Block Date or Session Slots</h3>
      </div>

      {error && (
        <div className="p-3 rounded-lg border border-destructive/30 bg-destructive/10 text-destructive text-xs font-medium">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-muted-foreground">
            Date
          </label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full px-3 py-2 rounded-lg bg-card border border-input text-sm focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-muted-foreground">
            Reason (Maintenance / Event)
          </label>
          <input
            type="text"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="e.g. Track Asphalt Maintenance"
            className="w-full px-3 py-2 rounded-lg bg-card border border-input text-sm focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-muted-foreground">
            Scope
          </label>
          <select
            value={carId}
            onChange={(e) => setCarId(e.target.value)}
            className="w-full px-3 py-2 rounded-lg bg-card border border-input text-sm focus:outline-none focus:ring-2 focus:ring-primary"
          >
            <option value="">Entire Track (All Vehicles)</option>
            {cars.map((c) => (
              <option key={c.id} value={c.id}>
                {c.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="space-y-2.5">
        <div className="inline-flex items-center p-1 rounded-lg bg-muted border border-border">
          <button
            type="button"
            onClick={() => setBlockMode("full-day")}
            className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
              blockMode === "full-day"
                ? "bg-background text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Full Day
          </button>
          <button
            type="button"
            onClick={() => setBlockMode("slots")}
            className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
              blockMode === "slots"
                ? "bg-background text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Specific Slots
          </button>
        </div>

        {blockMode === "slots" && (
          <div className="flex flex-wrap gap-2 pt-1">
            {DEFAULT_SESSION_SLOTS.map((slot) => {
              const active = selectedSlots.includes(slot);
              return (
                <button
                  key={slot}
                  type="button"
                  onClick={() => toggleSlot(slot)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                    active
                      ? "bg-primary/15 border-primary text-primary"
                      : "bg-card border-border text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <Clock className="size-3.5" />
                  <span>{slot}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      <div className="flex justify-end pt-1">
        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-xs font-semibold hover:opacity-90 disabled:opacity-50 cursor-pointer"
        >
          {isSubmitting ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <Plus className="size-4" />
          )}
          <span>{isSubmitting ? "Blocking..." : "Add Blocked Schedule"}</span>
        </button>
      </div>
    </form>
  );
}
