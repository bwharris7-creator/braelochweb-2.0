import { breweryDate, isClosedOn } from "./hours";
import { closures, site, siteEvents } from "./site";

/**
 * Live events from the Common Ninja calendar (PLAN.md §3, validated 2026-07-01).
 *
 * Source: the public widget page server-embeds all event data in its
 * __NEXT_DATA__ blob at props.pageProps.pluginData.data.content.items —
 * no API token needed. Cached via ISR (hourly). If Common Ninja ever changes
 * this structure, upgrade to their authed Widget Data API (same data):
 * GET api.commoninja.com/platform/api/v1/widgets/{id} with a Bearer token.
 *
 * Recurrence is rule-based, NOT pre-expanded: items may carry
 * recurringEvent ("daily" | "weekly") + totalRecurrings (total occurrence
 * count) and must be expanded into dated instances here.
 */

const WIDGET_ID = "8486c21f-ed86-4f36-8340-55ee24aea676";
const WIDGET_URL = `https://commoninja.site/${WIDGET_ID}`;
const REVALIDATE_SECONDS = 3600;
/** Safety cap so a malformed recurrence count can't flood the page. */
const MAX_RECURRENCES = 52;

interface RawCNEvent {
  id: string;
  title: string;
  description?: string;
  start: string;
  end?: string;
  allDay?: boolean;
  media?: string;
  location?: string;
  link?: string;
  linkText?: string;
  recurringEvent?: string;
  totalRecurrings?: number;
}

export interface EventInstance {
  id: string;
  title: string;
  description: string;
  start: Date;
  end: Date | null;
  allDay: boolean;
  image: string | null;
  location: string | null;
  link: string | null;
  linkText: string | null;
  kind: EventKind;
}

export type EventKind = "Live Music" | "Community" | "Off-Site" | "Event" | "Closed";

function classify(title: string, location: string | null): EventKind {
  const t = title.toLowerCase();
  if (t.includes("live music") || t.includes("open mic")) {
    return t.includes("open mic") ? "Community" : "Live Music";
  }
  if (t.includes("blood drive") || t.includes("fundraiser") || t.includes("charity")) {
    return "Community";
  }
  if (t.includes("braeloch @") || (location && !location.toLowerCase().includes("braeloch"))) {
    return "Off-Site";
  }
  return "Event";
}

const DAY_MS = 24 * 60 * 60 * 1000;

const STEP_DAYS: Record<string, number> = {
  daily: 1,
  weekly: 7,
};

/** Brewery-time UTC offset at a given instant, in ms (EDT = -4h, EST = -5h). */
function offsetMs(d: Date): number {
  const name = new Intl.DateTimeFormat("en-US", {
    timeZone: site.timezone,
    timeZoneName: "longOffset",
  })
    .formatToParts(d)
    .find((p) => p.type === "timeZoneName")?.value;
  const m = name?.match(/GMT([+-])(\d{2}):(\d{2})/);
  if (!m) return 0;
  return (m[1] === "-" ? -1 : 1) * (Number(m[2]) * 60 + Number(m[3])) * 60_000;
}

/**
 * Move a date by whole days, keeping the same clock time at the brewery.
 * Adding a flat 24h per day would shift repeating events by an hour whenever
 * daylight saving time starts or ends partway through the series.
 */
function addDays(d: Date, days: number): Date {
  const moved = new Date(d.getTime() + days * DAY_MS);
  return new Date(moved.getTime() + offsetMs(d) - offsetMs(moved));
}

/** Expand a raw event into one instance per occurrence. */
function expand(raw: RawCNEvent): EventInstance[] {
  const start = new Date(raw.start);
  if (isNaN(start.getTime())) return [];
  const end = raw.end ? new Date(raw.end) : null;

  const base: Omit<EventInstance, "start" | "end" | "id"> = {
    title: raw.title,
    description: raw.description ?? "",
    allDay: raw.allDay ?? false,
    image: raw.media || null,
    location: raw.location || null,
    link: raw.link || null,
    linkText: raw.linkText?.trim() || null,
    kind: classify(raw.title, raw.location || null),
  };

  const step = raw.recurringEvent ? STEP_DAYS[raw.recurringEvent] : undefined;
  const count = step ? Math.min(Math.max(raw.totalRecurrings ?? 1, 1), MAX_RECURRENCES) : 1;

  const instances = Array.from({ length: count }, (_, i) => ({
    ...base,
    id: count > 1 ? `${raw.id}-${i}` : raw.id,
    start: addDays(start, i * (step ?? 0)),
    end: end && !isNaN(end.getTime()) ? addDays(end, i * (step ?? 0)) : null,
  }));
  // Weekly specials don't run on days we're closed; one-off events are left alone.
  return step ? instances.filter((e) => !isClosedOn(breweryDate(e.start))) : instances;
}

/** "Closed" entries for the events list, dropped once the day is over. */
function closureEvents(): EventInstance[] {
  const today = breweryDate();
  return closures
    .filter((c) => c.date >= today)
    .map((c) => ({
      id: `closed-${c.date}`,
      title: `Closed for ${c.label}`,
      description: c.note,
      start: new Date(`${c.date}T17:00:00Z`), // midday, so it's the same date in brewery time
      end: null,
      allDay: true,
      image: null,
      location: null,
      link: null,
      linkText: null,
      kind: "Closed" as const,
    }));
}

/**
 * Fetch and parse all events. Returns null on source failure so callers can
 * render a graceful fallback instead of a blank section (PLAN.md §3).
 */
export async function getAllEvents(): Promise<EventInstance[] | null> {
  try {
    const res = await fetch(WIDGET_URL, { next: { revalidate: REVALIDATE_SECONDS } });
    if (!res.ok) return null;
    const html = await res.text();
    const match = html.match(/<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/);
    if (!match) return null;
    const data = JSON.parse(match[1]);
    const items: RawCNEvent[] | undefined =
      data?.props?.pageProps?.pluginData?.data?.content?.items;
    if (!Array.isArray(items)) return null;
    return [...items.flatMap(expand), ...siteEvents.flatMap(expand), ...closureEvents()].sort((a, b) => a.start.getTime() - b.start.getTime());
  } catch {
    return null;
  }
}

/** Upcoming events (start >= start of today, brewery time). */
export async function getUpcomingEvents(limit?: number): Promise<EventInstance[] | null> {
  const all = await getAllEvents();
  if (all === null) return null;
  const startOfTodayApprox = Date.now() - 24 * 60 * 60 * 1000; // generous: keep anything from the last day
  const upcoming = all.filter((e) => e.start.getTime() >= startOfTodayApprox);
  return limit ? upcoming.slice(0, limit) : upcoming;
}

/** Events between now and the end of the coming Sunday (brewery time, approx). */
export async function getThisWeekend(): Promise<EventInstance[] | null> {
  const upcoming = await getUpcomingEvents();
  if (upcoming === null) return null;
  const now = new Date();
  const weekdayET = new Intl.DateTimeFormat("en-US", {
    timeZone: site.timezone,
    weekday: "short",
  }).format(now);
  const dayIdx = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(weekdayET);
  const daysUntilSundayEnd = dayIdx === 0 ? 1 : 8 - dayIdx;
  const windowEnd = now.getTime() + daysUntilSundayEnd * 24 * 60 * 60 * 1000;
  return upcoming.filter((e) => e.start.getTime() <= windowEnd);
}

/* ---------- formatting helpers (brewery timezone) ---------- */

export function fmtEventDate(e: EventInstance): string {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: site.timezone,
    weekday: "short",
    month: "short",
    day: "numeric",
  }).format(e.start);
}

export function fmtEventTime(e: EventInstance): string {
  if (e.allDay) return "All Day";
  const fmt = new Intl.DateTimeFormat("en-US", {
    timeZone: site.timezone,
    hour: "numeric",
    minute: "2-digit",
  });
  const clean = (s: string) => s.replace(":00", "").replace(" ", "").toLowerCase();
  const start = clean(fmt.format(e.start));
  if (!e.end) return start;
  const end = clean(fmt.format(e.end));
  return end === start ? start : `${start}–${end}`;
}

export function fmtEventLongDate(e: EventInstance): string {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: site.timezone,
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(e.start);
}

/** YYYYMMDD in brewery time (all-day calendar entries). */
function ymdET(d: Date): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: site.timezone }).format(d).replaceAll("-", "");
}

/** Google Calendar "add event" link (mirrors the widget's Add to Calendar). */
function googleCalendarUrl(e: EventInstance): string {
  const utc = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const dates = e.allDay
    ? `${ymdET(e.start)}/${ymdET(addDays(e.start, 1))}`
    : `${utc(e.start)}/${utc(e.end ?? new Date(e.start.getTime() + 2 * 60 * 60 * 1000))}`;
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: e.title,
    dates,
    details: e.description,
    location: e.location || `${site.name}, ${site.address.street}, ${site.address.city}, ${site.address.state}`,
  });
  return `https://calendar.google.com/calendar/render?${params}`;
}

/**
 * Plain, serializable event for client components (the event detail popup).
 * Dates are pre-formatted on the server so they're always in brewery time.
 */
export interface EventCard {
  id: string;
  title: string;
  description: string;
  date: string;
  longDate: string;
  time: string;
  image: string | null;
  location: string | null;
  link: string | null;
  linkText: string | null;
  kind: EventKind;
  googleCalendarUrl: string;
}

export function toEventCard(e: EventInstance): EventCard {
  return {
    id: e.id,
    title: e.title,
    description: e.description.trim(),
    date: fmtEventDate(e),
    longDate: fmtEventLongDate(e),
    time: fmtEventTime(e),
    image: e.image,
    location: e.location,
    link: e.link,
    linkText: e.linkText,
    kind: e.kind,
    googleCalendarUrl: googleCalendarUrl(e),
  };
}

/** Deep link that opens an event's popup on /events. */
export const eventHref = (id: string) => `/events#event-${id}`;

/** schema.org Event JSON-LD for SEO (PLAN.md §6). */
export function eventsJsonLd(events: EventInstance[]) {
  // Closures aren't events; Google gets those from the hours data instead.
  return events.filter((e) => e.kind !== "Closed").map((e) => ({
    "@context": "https://schema.org",
    "@type": "Event",
    name: e.title,
    startDate: e.start.toISOString(),
    ...(e.end ? { endDate: e.end.toISOString() } : {}),
    ...(e.image ? { image: e.image } : {}),
    ...(e.description ? { description: e.description } : {}),
    eventStatus: "https://schema.org/EventScheduled",
    location: {
      "@type": "Place",
      name: e.location || site.name,
      address: {
        "@type": "PostalAddress",
        streetAddress: site.address.street,
        addressLocality: site.address.city,
        addressRegion: site.address.state,
        postalCode: site.address.zip,
        addressCountry: "US",
      },
    },
    organizer: { "@type": "Organization", name: site.name, url: site.url },
  }));
}
