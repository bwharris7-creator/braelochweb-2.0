import { site } from "./site";

/**
 * Holiday gift card promotion (December 2026).
 *
 * Shown as a dismissible banner on every page and a section on the homepage.
 * It switches itself off at the end date, even on pages that were built
 * before then: `promoHeadScript` runs in <head> before the page paints and
 * hides the promo once the date has passed (or if the visitor closed the
 * banner). Delete this file and its components in January.
 */
export const giftCardPromo = {
  id: "holiday-gift-cards-2026",
  /** When it comes down: closing time on New Year’s Eve, Dec 31, 2026 10pm Eastern (EST = UTC-5). */
  endsAt: "2027-01-01T03:00:00Z",
  /** Arryved storefront; Gift Cards is the first tab after the 21+ check. */
  shopUrl: site.orderUrl,
} as const;

const ENDS_AT_MS = Date.parse(giftCardPromo.endsAt);
export const PROMO_DISMISS_KEY = "promo-dismissed";

/** Server-side check, used to stop rendering the promo after it ends. */
export function promoActive(now: number = Date.now()): boolean {
  return now < ENDS_AT_MS;
}

/**
 * Runs synchronously in <head>, before first paint, so a closed or expired
 * promo never flashes on screen. Sets data attributes on <html>; CSS in
 * globals.css does the hiding.
 */
export const promoHeadScript = `(function(){var d=document.documentElement;if(Date.now()>=${ENDS_AT_MS})d.setAttribute("data-promo-ended","");try{if(localStorage.getItem("${PROMO_DISMISS_KEY}")==="${giftCardPromo.id}")d.setAttribute("data-promo-dismissed","")}catch(e){}})()`;
