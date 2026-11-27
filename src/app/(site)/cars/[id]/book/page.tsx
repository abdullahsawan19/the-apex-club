import { auth } from "@/auth";
import BookingPanel from "@/components/booking/BookingPanel";
import CarImage from "@/components/cars/CarImage";
import { getCarById } from "@/lib/cars";
import { formatPrice } from "@/lib/format";
import { getTrackNow } from "@/lib/time";
import { BOOKING_WINDOW_DAYS } from "@/lib/validations/booking";
import { CAR_DRIVE_TYPE_LABELS } from "@/lib/validations/car";
import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";

export const metadata: Metadata = {
  title: "Book a session",
  robots: { index: false, follow: false },
};

interface BookCarPageProps {
  params: Promise<{ id: string }>;
}

export default async function BookCarPage({ params }: BookCarPageProps) {
  const { id } = await params;
  const bookingPath = `/cars/${id}/book`;

  const session = await auth();

  if (!session?.user) {
    redirect(`/login?callbackUrl=${encodeURIComponent(bookingPath)}`);
  }

  const car = await getCarById(id);

  if (!car) {
    notFound();
  }

  if (!car.isAvailable) {
    redirect(`/cars/${car.id}`);
  }

  const title = `${car.brand} ${car.name}`;
  const { dateStr: today } = getTrackNow();

  return (
    <div className="mx-auto max-w-6xl space-y-6 py-8">
      <Link
        href={`/cars/${car.id}`}
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
        <span>Back to {title}</span>
      </Link>

      <div className="space-y-1">
        <h1 className="text-3xl font-extrabold tracking-tight">
          Book your session
        </h1>
        <p className="text-sm text-muted-foreground">
          Signed in as {session.user.name ?? session.user.email}.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        <div className="space-y-4 rounded-xl border border-border bg-card p-4 lg:col-span-2 lg:self-start">
          <div className="relative aspect-[16/10] w-full overflow-hidden rounded-lg bg-muted">
            <CarImage
              src={car.imageUrl}
              alt={title}
              sizes="(min-width: 1024px) 30vw, 100vw"
              priority
            />
          </div>
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              {car.brand}
            </p>
            <h2 className="text-xl font-bold">{car.name}</h2>
          </div>
          <ul className="space-y-1.5 text-sm text-muted-foreground">
            <li>{car.horsepower} HP</li>
            <li>{car.transmission}</li>
            <li>{CAR_DRIVE_TYPE_LABELS[car.driveType]}</li>
          </ul>
          <p className="border-t border-border pt-3 text-lg font-extrabold">
            {formatPrice(car.pricePerSession)}
            <span className="text-xs font-normal text-muted-foreground">
              {" "}
              / session
            </span>
          </p>
        </div>

        <div className="lg:col-span-3">
          <BookingPanel
            carId={car.id}
            carTitle={title}
            pricePerSession={car.pricePerSession}
            today={today}
            maxDays={BOOKING_WINDOW_DAYS}
          />
        </div>
      </div>
    </div>
  );
}
