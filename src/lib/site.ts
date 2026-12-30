/**
 * Single source of truth for business facts (PLAN.md §9C).
 * Consumed by the header, footer, OpenNowPill, and JSON-LD.
 */

export const site = {
  name: "Braeloch Brewing",
  tagline: "Craft beer, local food, and good company in Kennett Square",
  url: "https://braelochbrewing.beer",
  phone: "(610) 612-9242",
  phoneHref: "tel:+16106129242",
  email: "info@braelochbrewing.beer",
  address: {
    street: "225 Birch St",
    city: "Kennett Square",
    state: "PA",
    zip: "19348",
  },
  mapsUrl: "https://maps.google.com/?q=Braeloch+Brewing+225+Birch+St+Kennett+Square+PA+19348",
  // Real Arryved pickup link (verified from the current site, 2026-07-02)
  orderUrl: "https://commerce.arryved.com/location/BOJuuMkO/modality/pickup/",
  social: {
    instagram: "https://www.instagram.com/braelochbrewing/",
    facebook: "https://www.facebook.com/BraelochBrewing/",
    untappd: "https://untappd.com/BraelochBrewing",
  },
  timezone: "America/New_York",
} as const;

/** Weekly hours; day 0 = Sunday. `null` = closed. Times are 24h local. */
export const hours: Record<number, { open: number; close: number } | null> = {
  0: { open: 12, close: 20 }, // Sun 12–8
  1: null, // Mon closed
  2: null, // Tue closed
  3: { open: 16, close: 21 }, // Wed 4–9
  4: { open: 16, close: 21 }, // Thu 4–9
  5: { open: 12, close: 23 }, // Fri 12–11
  6: { open: 12, close: 23 }, // Sat 12–11
};

/**
 * One-time full-day closures (brewery-time dates). Drives the open/closed
 * pill, the hours lists, and Google's hours data. On the events list each one
 * shows as a "Closed" entry and replaces any weekly events that day.
 */
export const closures: { date: string; display: string; label: string; note: string }[] = [
  {
    date: "2026-12-24",
    display: "Thu, Dec 24",
    label: "Christmas Eve",
    note: "We’re closed Christmas Eve and Christmas Day. See you Saturday, December 26, when we open at noon. Happy holidays!",
  },
  {
    date: "2026-12-25",
    display: "Fri, Dec 25",
    label: "Christmas Day",
    note: "We’re closed Christmas Day. See you Saturday, December 26, when we open at noon. Merry Christmas!",
  },
];

/**
 * One-time changed hours (brewery-time dates, 24h times). Same reach as
 * closures: the open/closed pill, the hours lists and Google's hours data.
 */
export const specialHours: { date: string; display: string; label: string; open: number; close: number }[] = [
  { date: "2026-12-30", display: "Wed, Dec 30", label: "Penn State vs. Kentucky watch party", open: 15, close: 21 },
  { date: "2026-12-31", display: "Thu, Dec 31", label: "New Year’s Eve", open: 16, close: 22 },
];

/**
 * Website-only events, for things that aren't in the Common Ninja calendar.
 * If staff also add one to the calendar, delete it here or it shows twice.
 */
export const siteEvents: {
  id: string;
  title: string;
  start: string;
  end?: string;
  description: string;
}[] = [
  {
    id: "psu-kentucky-music-city-bowl-2026",
    title: "Penn State vs. Kentucky Watch Party",
    start: "2026-12-30T20:00:00Z", // 3pm Eastern
    description:
      "The Liberty Mutual Music City Bowl, sound on! We’re opening early at 3pm for kickoff. Come watch Penn State take on Kentucky with us.",
  },
];

export const hoursDisplay = [
  { days: "Mon–Tue", hours: "Closed" },
  { days: "Wed–Thu", hours: "4pm–9pm" },
  { days: "Fri–Sat", hours: "12pm–11pm" },
  { days: "Sun", hours: "12pm–8pm" },
];

export const nav = [
  { label: "Let’s Drink", href: "/beer" },
  { label: "Let’s Eat", href: "/food" },
  { label: "Events", href: "/events" },
  { label: "Private Events", href: "/private-events" },
  { label: "About", href: "/about" },
  { label: "Visit", href: "/visit" },
] as const;
