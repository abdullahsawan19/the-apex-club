import { auth } from "@/auth";
import { Button } from "@/components/ui/button";
import { cancelPendingBooking } from "@/lib/booking-actions";
import { connectToDB } from "@/lib/db";
import Booking from "@/models/Booking";
import { XCircle } from "lucide-react";
import mongoose from "mongoose";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

export const metadata: Metadata = {
  title: "Payment cancelled",
  robots: { index: false, follow: false },
};

interface PaymentCancelPageProps {
  searchParams: Promise<{ booking_id?: string }>;
}

export default async function PaymentCancelPage({
  searchParams,
}: PaymentCancelPageProps) {
  const { booking_id: bookingId } = await searchParams;

  const session = await auth();

  if (!session?.user) {
    redirect("/login");
  }

  let retryHref = "/cars";

  if (bookingId && mongoose.isValidObjectId(bookingId)) {
    await connectToDB();

    const booking = await Booking.findOne({
      _id: bookingId,
      user: session.user.id,
    }).lean();

    if (booking) {
      retryHref = `/cars/${String(booking.car)}/book`;
      await cancelPendingBooking(String(booking._id), session.user.id);
    }
  }

  return (
    <div className="mx-auto max-w-xl space-y-6 py-16 text-center">
      <XCircle className="mx-auto size-14 text-muted-foreground" />

      <div className="space-y-2">
        <h1 className="text-3xl font-extrabold tracking-tight">
          Payment cancelled
        </h1>
        <p className="text-muted-foreground">
          No money was taken and your time slot has been released. You can pick
          a time again whenever you are ready.
        </p>
      </div>

      <div className="flex flex-wrap justify-center gap-3">
        <Button asChild>
          <Link href={retryHref}>Choose a time again</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/cars">Browse cars</Link>
        </Button>
      </div>
    </div>
  );
}
