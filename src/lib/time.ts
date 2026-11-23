export const TRACK_TZ = "Africa/Cairo";

/**
 * Current date/time as seen at the track (Cairo), regardless of server timezone.
 * dateStr: YYYY-MM-DD, minutes: minutes since midnight.
 */
export function getTrackNow(now = new Date()) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: TRACK_TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now);

  const get = (type: string) => parts.find((p) => p.type === type)!.value;

  return {
    dateStr: `${get("year")}-${get("month")}-${get("day")}`,
    minutes: Number(get("hour")) * 60 + Number(get("minute")),
  };
}
