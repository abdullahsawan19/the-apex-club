export function parseLapTime(input: string): number | null {
  const value = input.trim().replace(",", ".");
  const match = value.match(/^(?:(\d{1,2}):)?(\d{1,3})(?:\.(\d{1,3}))?$/);

  if (!match) return null;

  const hasMinutes = match[1] !== undefined;
  const minutes = hasMinutes ? Number(match[1]) : 0;
  const seconds = Number(match[2]);
  const fraction = match[3] ? Number(`0.${match[3]}`) : 0;

  if (hasMinutes && seconds >= 60) return null;

  return minutes * 60 + seconds + fraction;
}

export function formatLapTime(totalSeconds: number): string {
  const totalMs = Math.round(totalSeconds * 1000);
  const minutes = Math.floor(totalMs / 60000);
  const seconds = (totalMs % 60000) / 1000;

  return `${minutes}:${seconds.toFixed(3).padStart(6, "0")}`;
}
