import Reveal from "@/components/home/Reveal";
import SectionShell from "@/components/home/SectionShell";
import { TRACK } from "@/lib/track";
import { Check } from "lucide-react";

const CIRCUIT_PATH =
  "M 60 190 C 40 150, 70 110, 120 105 L 190 98 C 240 92, 250 50, 300 48 C 350 46, 370 90, 345 125 C 320 160, 260 150, 250 185 C 240 220, 170 225, 120 215 C 85 208, 66 205, 60 190 Z";

const POINTS = [
  "Only one car on the track at any time",
  "One-hour private sessions, booked online",
  "Classic, sports and supercars in the same garage",
];

export default function CircuitSection() {
  return (
    <SectionShell>
      <div className="grid items-center gap-10 lg:grid-cols-2">
        <Reveal from="left">
          <div className="space-y-5">
            <p className="text-sm font-semibold uppercase tracking-[0.25em] text-brand">
              The circuit
            </p>
            <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
              A private circuit, built for the drive
            </h2>
            <p className="text-muted-foreground">
              {TRACK.name} runs {TRACK.lengthKm} km a lap. Every session is
              yours alone: no traffic, no waiting, just you, the car and the
              racing line.
            </p>
            <ul className="space-y-3">
              {POINTS.map((point) => (
                <li key={point} className="flex items-start gap-3 text-sm">
                  <span className="mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-brand/15 text-brand">
                    <Check className="size-3.5" />
                  </span>
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>
        </Reveal>

        <Reveal from="right">
          <div className="rounded-2xl border border-border bg-card p-6">
            <svg
              viewBox="0 0 400 260"
              role="img"
              aria-label="Illustration of the track layout"
              className="h-auto w-full"
            >
              <path
                d={CIRCUIT_PATH}
                fill="none"
                strokeWidth={22}
                strokeLinejoin="round"
                strokeLinecap="round"
                style={{ stroke: "var(--muted)" }}
              />
              <path
                d={CIRCUIT_PATH}
                fill="none"
                strokeWidth={2}
                strokeDasharray="8 10"
                opacity={0.6}
                style={{ stroke: "var(--muted-foreground)" }}
              />
              <rect
                x={153}
                y={86}
                width={5}
                height={24}
                style={{ fill: "var(--foreground)" }}
              />
              <text
                x={118}
                y={80}
                fontSize={9}
                letterSpacing={2}
                style={{ fill: "var(--muted-foreground)" }}
              >
                START / FINISH
              </text>
              <circle
                r={7}
                className="apex-lap-dot"
                style={{ fill: "var(--brand)" }}
              >
                <animateMotion
                  dur="8s"
                  repeatCount="indefinite"
                  path={CIRCUIT_PATH}
                />
              </circle>
            </svg>
            <p className="mt-2 text-center text-xs text-muted-foreground">
              {TRACK.name} · {TRACK.lengthKm} km
            </p>
          </div>
        </Reveal>
      </div>
    </SectionShell>
  );
}
