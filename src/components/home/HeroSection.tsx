import { Button } from "@/components/ui/button";
import Link from "next/link";

interface HeroSectionProps {
  isLoggedIn: boolean;
  userName?: string | null;
}

const CAR_WIDTH = "w-[44vw] sm:w-[32vw] lg:w-[24vw] max-w-[440px]";

export default function HeroSection({
  isLoggedIn,
  userName,
}: HeroSectionProps) {
  return (
    <section className="apex-hero-bg relative -m-6 flex min-h-[calc(100svh-4rem)] flex-col overflow-hidden">
      {/* Text content */}
      <div className="flex flex-1 flex-col items-center justify-center gap-5 px-6 pt-12 pb-44 text-center sm:pb-52 lg:pb-60">
        <span className="rounded-full border border-border bg-card/60 px-4 py-1 text-xs font-semibold uppercase tracking-[0.25em] text-muted-foreground">
          Track Day Experience
        </span>

        <h1 className="text-4xl font-extrabold tracking-tight sm:text-6xl lg:text-7xl">
          Welcome to <span className="text-brand">The Apex Club</span>
        </h1>

        <p className="max-w-xl text-base text-muted-foreground sm:text-lg">
          {isLoggedIn
            ? `Hello, ${userName ?? "Driver"}. Pick your car and book your next session on the track.`
            : "Drive the world's most exciting cars on a private track. Sign in to book your session."}
        </p>

        <div className="mt-2 flex flex-wrap items-center justify-center gap-3">
          <Button asChild size="lg">
            <Link href="/cars">Browse Cars</Link>
          </Button>

          {!isLoggedIn && (
            <Button asChild size="lg" variant="outline">
              <Link href="/login">Sign In</Link>
            </Button>
          )}
        </div>
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-56 sm:h-64"
      >
        <div className="absolute inset-x-0 bottom-0 h-24 border-t border-border bg-gradient-to-b from-card/30 to-card/80 sm:h-28">
          <div className="apex-road-line absolute inset-x-0 top-1/2 h-[3px] -translate-y-1/2" />
        </div>

        {/* Far lane (top half of the road): Ferrari, right -> left, nose points LEFT */}
        <div
          className={`apex-car-rtl absolute left-0 bottom-14 sm:bottom-[4.25rem] ${CAR_WIDTH}`}
        >
          <div className="origin-bottom scale-90 opacity-90">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/cars/ferrari.webp"
              alt=""
              draggable={false}
              className="h-auto w-full select-none"
            />
          </div>
        </div>

        {/* Near lane (bottom half of the road): Porsche, left -> right, nose points RIGHT */}
        <div
          className={`apex-car-ltr absolute left-0 bottom-2.5 sm:bottom-3 ${CAR_WIDTH}`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/cars/porsche.webp"
            alt=""
            draggable={false}
            className="h-auto w-full select-none"
          />
        </div>
      </div>
    </section>
  );
}
