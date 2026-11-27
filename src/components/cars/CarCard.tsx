import { formatPrice } from "@/lib/format";
import type { PublicCar } from "@/types/car";
import { ArrowRight, Gauge } from "lucide-react";
import Link from "next/link";
import CarImage from "./CarImage";

interface CarCardProps {
  car: PublicCar;
  priority?: boolean;
}

export default function CarCard({ car, priority = false }: CarCardProps) {
  const title = `${car.brand} ${car.name}`;

  return (
    <Link
      href={`/cars/${car.id}`}
      className="group flex flex-col overflow-hidden rounded-xl border border-border bg-card transition-colors hover:border-primary/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
    >
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-muted">
        <CarImage
          src={car.imageUrl}
          alt={title}
          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          priority={priority}
          className="transition-transform duration-500 group-hover:scale-105"
        />
        <span className="absolute left-3 top-3 rounded-full bg-background/80 px-2.5 py-0.5 text-xs font-semibold backdrop-blur">
          {car.category}
        </span>
      </div>

      <div className="flex flex-1 flex-col gap-3 p-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            {car.brand}
          </p>
          <h3 className="text-lg font-bold leading-snug">{car.name}</h3>
        </div>

        <ul className="flex flex-wrap gap-2 text-xs">
          <li className="inline-flex items-center gap-1 rounded-full bg-muted px-2.5 py-1 font-medium">
            <Gauge className="size-3.5" />
            {car.horsepower} HP
          </li>
          <li className="rounded-full bg-muted px-2.5 py-1 font-medium">
            {car.transmission}
          </li>
          <li className="rounded-full bg-muted px-2.5 py-1 font-medium">
            {car.driveType}
          </li>
        </ul>

        <div className="mt-auto flex items-center justify-between pt-2">
          <p>
            <span className="text-xl font-extrabold">
              {formatPrice(car.pricePerSession)}
            </span>
            <span className="text-xs text-muted-foreground"> / session</span>
          </p>
          <span className="inline-flex items-center gap-1 text-sm font-medium text-primary">
            Details
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
          </span>
        </div>
      </div>
    </Link>
  );
}
