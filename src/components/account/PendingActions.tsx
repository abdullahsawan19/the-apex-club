"use client";

import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

interface PendingActionsProps {
  bookingId: string;
  holdUntil: string;
}

export default function PendingActions({
  bookingId,
  holdUntil,
}: PendingActionsProps) {
  const router = useRouter();
  const [busy, setBusy] = useState<"pay" | "cancel" | null>(null);

  const handlePay = async () => {
    setBusy("pay");

    try {
      const res = await fetch(`/api/bookings/${bookingId}/pay`, {
        method: "POST",
      });
      const data = await res.json();

      if (!res.ok || !data.url) {
        toast.error(data?.error || "Could not resume the payment.");
        setBusy(null);
        router.refresh();
        return;
      }

      window.location.assign(data.url as string);
    } catch {
      toast.error("Network error. Please try again.");
      setBusy(null);
    }
  };

  const handleCancel = async () => {
    const confirmed = window.confirm(
      "Cancel this booking? Your time slot will be released.",
    );

    if (!confirmed) return;

    setBusy("cancel");

    try {
      const res = await fetch(`/api/bookings/${bookingId}/cancel`, {
        method: "POST",
      });
      const data = await res.json();

      if (!res.ok) {
        toast.error(data?.error || "Could not cancel the booking.");
        return;
      }

      toast.success("Booking cancelled.");
      router.refresh();
    } catch {
      toast.error("Network error. Please try again.");
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3">
      <p className="text-xs font-medium text-amber-700 dark:text-amber-400">
        Waiting for payment. Your slot is held until {holdUntil} (Cairo time).
      </p>
      <div className="flex gap-2">
        <Button size="sm" onClick={handlePay} disabled={busy !== null}>
          {busy === "pay" && <Loader2 className="size-3.5 animate-spin" />}
          Pay now
        </Button>
        <Button
          size="sm"
          variant="outline"
          onClick={handleCancel}
          disabled={busy !== null}
        >
          {busy === "cancel" && <Loader2 className="size-3.5 animate-spin" />}
          Cancel
        </Button>
      </div>
    </div>
  );
}
