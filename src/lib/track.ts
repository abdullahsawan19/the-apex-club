import type { CarCategory } from "@/lib/validations/car";

export const TRACK = {
  name: "Apex Circuit",
  lengthKm: 3.2,
  minLapSeconds: 40,
  maxLapSeconds: 600,
} as const;

export type DriverLevel = "Beginner" | "Intermediate" | "Advanced" | "Pro";

const SPEED_THRESHOLDS_KMH: Record<
  CarCategory,
  readonly [number, number, number]
> = {
  Classic: [85, 100, 115],
  Sports: [100, 115, 130],
  Supercar: [110, 125, 140],
};

export interface LapAssessment {
  level: DriverLevel;
  lapSeconds: number;
  avgSpeedKmh: number;
}

export function assessLap(
  category: CarCategory,
  lapSeconds: number,
): LapAssessment {
  const avgSpeedKmh = TRACK.lengthKm / (lapSeconds / 3600);
  const [intermediate, advanced, pro] = SPEED_THRESHOLDS_KMH[category];

  let level: DriverLevel = "Beginner";

  if (avgSpeedKmh >= pro) level = "Pro";
  else if (avgSpeedKmh >= advanced) level = "Advanced";
  else if (avgSpeedKmh >= intermediate) level = "Intermediate";

  return {
    level,
    lapSeconds,
    avgSpeedKmh: Math.round(avgSpeedKmh * 10) / 10,
  };
}
