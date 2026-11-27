"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { toast } from "sonner";

interface PaymentStatusWatcherProps {
  bookingId: string;
  status: "Pending" | "Confirmed" | "Completed" | "Cancelled";
}

const POLL_INTERVAL_MS = 3000;
const MAX_ATTEMPTS = 10;

export default function PaymentStatusWatcher({
  bookingId,
  status,
}: PaymentStatusWatcherProps) {
  const router = useRouter();

  useEffect(() => {
    if (status === "Confirmed") {
      toast.success("Booking confirmed! A confirmation email is on its way.", {
        id: `booking-confirmed-${bookingId}`,
      });
      return;
    }

    if (status !== "Pending") return;

    let attempts = 0;

    const timer = setInterval(() => {
      attempts += 1;
      router.refresh();

      if (attempts >= MAX_ATTEMPTS) {
        clearInterval(timer);
      }
    }, POLL_INTERVAL_MS);

    return () => clearInterval(timer);
  }, [bookingId, status, router]);

  return null;
}
