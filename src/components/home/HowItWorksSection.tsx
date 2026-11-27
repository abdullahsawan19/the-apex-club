import Reveal from "@/components/home/Reveal";
import SectionShell from "@/components/home/SectionShell";
import { CalendarCheck2, CarFront, Flag } from "lucide-react";

const STEPS = [
  {
    icon: CarFront,
    title: "Pick your car",
    text: "Browse the fleet, compare power, drive type and price, or ask our AI concierge to choose for you.",
  },
  {
    icon: CalendarCheck2,
    title: "Book your hour",
    text: "Choose a day and a one-hour slot, then pay securely online. Your confirmation arrives by email.",
  },
  {
    icon: Flag,
    title: "Drive the track",
    text: "Arrive, get in and drive. After the session, log your lap time and let the AI coach rate your level.",
  },
];

export default function HowItWorksSection() {
  return (
    <SectionShell>
      <Reveal>
        <div className="mb-10 max-w-2xl space-y-3">
          <p className="text-sm font-semibold uppercase tracking-[0.25em] text-brand">
            How it works
          </p>
          <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
            From the garage to the racing line in three steps
          </h2>
        </div>
      </Reveal>

      <div className="grid gap-4 md:grid-cols-3">
        {STEPS.map((step, index) => {
          const Icon = step.icon;

          return (
            <Reveal key={step.title} delay={index * 120}>
              <div className="h-full rounded-xl border border-border bg-card p-6">
                <div className="flex items-center justify-between">
                  <span className="inline-flex size-11 items-center justify-center rounded-xl bg-brand/15 text-brand">
                    <Icon className="size-5" />
                  </span>
                  <span className="text-4xl font-extrabold text-muted-foreground/30">
                    0{index + 1}
                  </span>
                </div>
                <h3 className="mt-5 text-lg font-bold">{step.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  {step.text}
                </p>
              </div>
            </Reveal>
          );
        })}
      </div>
    </SectionShell>
  );
}
