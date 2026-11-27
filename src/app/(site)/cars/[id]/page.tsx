import { auth } from "@/auth";
import BookNowButton from "@/components/cars/BookNowButton";
import CarGallery from "@/components/cars/CarGallery";
import { getCarById } from "@/lib/cars";
import { formatPrice } from "@/lib/format";
import { CAR_DRIVE_TYPE_LABELS } from "@/lib/validations/car";
import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

interface CarDetailsPageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({
  params,
}: CarDetailsPageProps): Promise<Metadata> {
  const { id } = await params;
  const car = await getCarById(id);

  if (!car) {
    return { title: "Car not found" };
  }

  const title = `${car.brand} ${car.name}`;

  return {
    title,
    description:
      car.description ||
      `Book a one-hour track session in the ${title}: ${car.horsepower} HP, ${car.transmission}, ${car.driveType}.`,
    robots: { index: true, follow: true },
    openGraph: {
      title,
      images: car.imageUrl.startsWith("/") ? [car.imageUrl] : undefined,
    },
  };
}

export default async function CarDetailsPage({ params }: CarDetailsPageProps) {
  const { id } = await params;
  const car = await getCarById(id);

  if (!car) {
    notFound();
  }

  const session = await auth();
  const title = `${car.brand} ${car.name}`;
  const gallery = [car.imageUrl, ...car.images];

  const specs = [
    { label: "Horsepower", value: `${car.horsepower} HP` },
    { label: "Transmission", value: car.transmission },
    { label: "Drive", value: CAR_DRIVE_TYPE_LABELS[car.driveType] },
    { label: "Category", value: car.category },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-6 py-8">
      <Link
        href="/cars"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
        <span>All cars</span>
      </Link>

      <div className="grid gap-8 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <CarGallery images={gallery} alt={title} />
        </div>

        <div className="space-y-6 lg:col-span-2">
          <div className="space-y-3">
            <span className="inline-block rounded-full bg-muted px-3 py-1 text-xs font-semibold">
              {car.category}
            </span>
            <div>
              <p className="text-sm font-medium uppercase tracking-wider text-muted-foreground">
                {car.brand}
              </p>
              <h1 className="text-4xl font-extrabold tracking-tight">
                {car.name}
              </h1>
            </div>
            {car.description && (
              <p className="text-muted-foreground">{car.description}</p>
            )}
          </div>

          <dl className="grid grid-cols-2 gap-3">
            {specs.map((spec) => (
              <div
                key={spec.label}
                className="rounded-xl border border-border bg-card p-4"
              >
                <dt className="text-xs font-medium text-muted-foreground">
                  {spec.label}
                </dt>
                <dd className="mt-1 text-sm font-bold">{spec.value}</dd>
              </div>
            ))}
          </dl>

          <div className="space-y-4 rounded-xl border border-border bg-card p-6 lg:sticky lg:top-24">
            {!car.isAvailable && (
              <p className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs font-medium text-amber-400">
                This car is currently unavailable for booking.
              </p>
            )}

            <div>
              <p className="text-sm text-muted-foreground">Price per session</p>
              <p className="text-3xl font-extrabold">
                {formatPrice(car.pricePerSession)}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                One-hour exclusive session: only one car is on the track at a
                time.
              </p>
            </div>

            <BookNowButton
              carId={car.id}
              isLoggedIn={!!session?.user}
              isAvailable={car.isAvailable}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
