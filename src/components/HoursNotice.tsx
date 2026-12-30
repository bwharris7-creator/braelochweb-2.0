"use client";

import { useSyncExternalStore } from "react";
import { upcomingHourNotices } from "@/lib/hours";

const subscribe = (onChange: () => void) => {
  const timer = setInterval(onChange, 60_000);
  return () => clearInterval(timer);
};
const getText = () => upcomingHourNotices().join("\n");

/**
 * Closures and changed hours (one line per day) for the hours lists. Checked against the
 * visitor's clock so it disappears after the day, even on static pages.
 */
export default function HoursNotice({ className = "" }: { className?: string }) {
  const text = useSyncExternalStore(subscribe, getText, () => "");
  return text ? <p className={`whitespace-pre-line ${className}`}>{text}</p> : null;
}
