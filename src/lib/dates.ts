const TZ = process.env.APP_TIMEZONE || "Asia/Kuala_Lumpur";

/** Today's date as YYYY-MM-DD in the app's time zone. */
export function today(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(new Date());
}

export function addDays(iso: string, days: number): string {
  const [y, m, d] = iso.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + days));
  return dt.toISOString().slice(0, 10);
}

export function daysBetween(fromIso: string, toIso: string): number {
  const a = Date.parse(fromIso + "T00:00:00Z");
  const b = Date.parse(toIso + "T00:00:00Z");
  return Math.round((b - a) / 86_400_000);
}

/** e.g. "Fri 12 Dec" */
export function niceDate(iso: string): string {
  const dt = new Date(iso + "T00:00:00Z");
  return dt.toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  });
}

/** Plain words: "Today", "Tomorrow", "2 days late", "In 5 days". */
export function whenText(iso: string | null): string {
  if (!iso) return "No date";
  const diff = daysBetween(today(), iso);
  if (diff === 0) return "Today";
  if (diff === 1) return "Tomorrow";
  if (diff === -1) return "1 day late";
  if (diff < 0) return `${-diff} days late`;
  return `In ${diff} days`;
}

export function niceDateTime(ts: string): string {
  return new Date(ts).toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
    timeZone: TZ,
  });
}
