import CarCard from "@/components/cars/CarCard";
import Reveal from "@/components/home/Reveal";
import SectionShell from "@/components/home/SectionShell";
import type { PublicCar } from "@/types/car";
import { ArrowRight } from "lucide-react";
import Link from "next/link";

interface FeaturedCarsSectionProps {
  cars: PublicCar[];
}

export default function FeaturedCarsSection({
  cars,
}: FeaturedCarsSectionProps) {
  if (cars.length === 0) return null;

  return (
    <SectionShell>
      <Reveal>
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl space-y-3">
            <p className="text-sm font-semibold uppercase tracking-[0.25em] text-brand">
              The fleet
            </p>
            <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
              Meet your next lap
            </h2>
          </div>
          <Link
            href="/cars"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
          >
            View all cars
            <ArrowRight className="size-4" />
          </Link>
        </div>
      </Reveal>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {cars.map((car, index) => (
          <Reveal key={car.id} delay={index * 120}>
            <CarCard car={car} />
          </Reveal>
        ))}
      </div>
    </SectionShell>
  );
}
