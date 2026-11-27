import Reveal from "@/components/home/Reveal";
import SectionShell from "@/components/home/SectionShell";
import { Button } from "@/components/ui/button";
import Link from "next/link";

interface FinalCtaSectionProps {
  isLoggedIn: boolean;
}

export default function FinalCtaSection({ isLoggedIn }: FinalCtaSectionProps) {
  return (
    <SectionShell>
      <Reveal>
        <div className="overflow-hidden rounded-2xl border border-border bg-card">
          <div className="apex-checker" />
          <div className="space-y-5 px-6 py-14 text-center">
            <h2 className="text-3xl font-extrabold tracking-tight sm:text-5xl">
              Ready for your lap?
            </h2>
            <p className="mx-auto max-w-xl text-muted-foreground">
              Pick a car, choose your hour and take the track. It takes less
              than two minutes to book.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <Button asChild size="lg">
                <Link href="/cars">Book a session</Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link href="/ai-suggestion">Ask the AI concierge</Link>
              </Button>
              {!isLoggedIn && (
                <Button asChild size="lg" variant="ghost">
                  <Link href="/register">Create an account</Link>
                </Button>
              )}
            </div>
          </div>
          <div className="apex-checker" />
        </div>
      </Reveal>
    </SectionShell>
  );
}
