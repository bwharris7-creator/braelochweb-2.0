import { closures, hours, site, specialHours } from "./site";

export type OpenStatus =
  | { open: true; closesAt: string }
  | { open: false; opensNext: string };

function fmt(hour24: number): string {
  const h = hour24 % 12 === 0 ? 12 : hour24 % 12;
  return `${h}${hour24 < 12 ? "am" : "pm"}`;
}

const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

/** Current day/hour in the brewery's timezone, regardless of viewer locale. */
function nowInBreweryTz(date = new Date()): { day: number; hour: number } {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: site.timezone,
    weekday: "short",
    hour: "numeric",
    hour12: false,
  }).formatToParts(date);
  const weekday = parts.find((p) => p.type === "weekday")?.value ?? "Sun";
  const hour = Number(parts.find((p) => p.type === "hour")?.value ?? 0);
  const day = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(weekday);
  return { day, hour: hour === 24 ? 0 : hour };
}

/** YYYY-MM-DD in the brewery's timezone. */
export function breweryDate(date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: site.timezone }).format(date);
}

export function isClosedOn(ymd: string): boolean {
  return closures.some((c) => c.date === ymd);
}

/** Add whole days to a YYYY-MM-DD date. */
function plusDays(ymd: string, days: number): string {
  const d = new Date(`${ymd}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/** Hours on a given date: one-time closures and changed hours beat the weekly schedule. */
function hoursOn(ymd: string, weekday: number) {
  if (isClosedOn(ymd)) return null;
  const special = specialHours.find((s) => s.date === ymd);
  return special ? { open: special.open, close: special.close } : hours[weekday];
}

/** Closures and changed hours in the next two weeks (including today), as display lines. */
export function upcomingHourNotices(date = new Date()): string[] {
  const today = breweryDate(date);
  const limit = plusDays(today, 14);
  const soon = (d: string) => d >= today && d <= limit;
  return [
    ...closures.filter((c) => soon(c.date)).map((c) => ({ date: c.date, text: `Closed ${c.display} (${c.label})` })),
    ...specialHours
      .filter((s) => soon(s.date))
      .map((s) => ({
        date: s.date,
        text: `${s.date === today ? "Today" : s.display}: open ${fmt(s.open)}–${fmt(s.close)} (${s.label})`,
      })),
  ]
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((n) => n.text);
}

export function getOpenStatus(date = new Date()): OpenStatus {
  const { day, hour } = nowInBreweryTz(date);
  const todayYmd = breweryDate(date);
  const today = hoursOn(todayYmd, day);

  if (today && hour >= today.open && hour < today.close) {
    return { open: true, closesAt: fmt(today.close) };
  }

  // Opens later today?
  if (today && hour < today.open) {
    return { open: false, opensNext: `today at ${fmt(today.open)}` };
  }

  // Find the next open day
  for (let i = 1; i <= 7; i++) {
    const next = hoursOn(plusDays(todayYmd, i), (day + i) % 7);
    if (next) {
      const dayName = i === 1 ? "tomorrow" : DAY_NAMES[(day + i) % 7];
      return { open: false, opensNext: `${dayName} at ${fmt(next.open)}` };
    }
  }
  return { open: false, opensNext: "soon" };
}
