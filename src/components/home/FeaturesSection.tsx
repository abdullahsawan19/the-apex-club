import Reveal from "@/components/home/Reveal";
import SectionShell from "@/components/home/SectionShell";
import { CreditCard, Gauge, ShieldCheck, Sparkles } from "lucide-react";

const FEATURES = [
  {
    icon: ShieldCheck,
    title: "Exclusive sessions",
    text: "Each hour belongs to one driver. Nobody shares the track with you.",
  },
  {
    icon: Gauge,
    title: "A curated fleet",
    text: "Classic, sports and supercars prepared and ready for every session.",
  },
  {
    icon: CreditCard,
    title: "Secure online payment",
    text: "Pay with Stripe and get an instant confirmation email. Cancelled by us? You get refunded.",
  },
  {
    icon: Sparkles,
    title: "AI concierge and lap coach",
    text: "Get a car recommendation for your level, then a rating and tips after your session.",
  },
];

export default function FeaturesSection() {
  return (
    <SectionShell>
      <Reveal>
        <div className="mb-10 max-w-2xl space-y-3">
          <p className="text-sm font-semibold uppercase tracking-[0.25em] text-brand">
            Why Apex
          </p>
          <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
            Everything a track day should be
          </h2>
        </div>
      </Reveal>

      <div className="grid gap-4 sm:grid-cols-2">
        {FEATURES.map((feature, index) => {
          const Icon = feature.icon;

          return (
            <Reveal
              key={feature.title}
              from={index % 2 === 0 ? "left" : "right"}
              delay={(index % 2) * 120}
            >
              <div className="flex h-full gap-4 rounded-xl border border-border bg-card p-6">
                <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl bg-brand/15 text-brand">
                  <Icon className="size-5" />
                </span>
                <div>
                  <h3 className="font-bold">{feature.title}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {feature.text}
                  </p>
                </div>
              </div>
            </Reveal>
          );
        })}
      </div>
    </SectionShell>
  );
}
