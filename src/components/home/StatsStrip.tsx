import Reveal from "@/components/home/Reveal";
import SectionShell from "@/components/home/SectionShell";
import { DEFAULT_SESSION_SLOTS } from "@/lib/schedule";
import { TRACK } from "@/lib/track";

interface StatsStripProps {
  carCount: number;
}

export default function StatsStrip({ carCount }: StatsStripProps) {
  const stats = [
    { value: String(carCount), label: "Cars in the fleet" },
    {
      value: String(DEFAULT_SESSION_SLOTS.length),
      label: "Sessions every day",
    },
    { value: "1", label: "Car on track at a time" },
    { value: `${TRACK.lengthKm} km`, label: "Of private circuit" },
  ];

  return (
    <SectionShell compact>
      <dl className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((stat, index) => (
          <Reveal key={stat.label} delay={index * 100}>
            <div className="rounded-xl border border-border bg-card p-6 text-center">
              <dd className="text-4xl font-extrabold tracking-tight text-brand">
                {stat.value}
              </dd>
              <dt className="mt-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">
                {stat.label}
              </dt>
            </div>
          </Reveal>
        ))}
      </dl>
    </SectionShell>
  );
}
