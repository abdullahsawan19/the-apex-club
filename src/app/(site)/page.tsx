import { auth } from "@/auth";
import CircuitSection from "@/components/home/CircuitSection";
import FeaturedCarsSection from "@/components/home/FeaturedCarsSection";
import FeaturesSection from "@/components/home/FeaturesSection";
import FinalCtaSection from "@/components/home/FinalCtaSection";
import HeroSection from "@/components/home/HeroSection";
import HowItWorksSection from "@/components/home/HowItWorksSection";
import StatsStrip from "@/components/home/StatsStrip";
import TrackJourney from "@/components/home/TrackJourney";
import { getAvailableCars } from "@/lib/cars";
import type { PublicCar } from "@/types/car";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: { absolute: "The Apex Club | Private track-day sessions" },
  description:
    "Book an exclusive one-hour session on a private circuit and drive classic, sports and supercars with the whole track to yourself.",
  robots: { index: true, follow: true },
};

export default async function HomePage() {
  const [session, cars] = await Promise.all([
    auth(),
    getAvailableCars().catch((): PublicCar[] => []),
  ]);

  const featuredCars = [...cars]
    .sort((a, b) => b.horsepower - a.horsepower)
    .slice(0, 3);

  return (
    <>
      <HeroSection
        isLoggedIn={!!session?.user}
        userName={session?.user?.name}
      />

      <TrackJourney>
        <StatsStrip carCount={cars.length} />
        <CircuitSection />
        <HowItWorksSection />
        <FeaturesSection />
        <FeaturedCarsSection cars={featuredCars} />
        <FinalCtaSection isLoggedIn={!!session?.user} />
      </TrackJourney>
    </>
  );
}
