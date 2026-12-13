"use client";

import { giftCardPromo, PROMO_DISMISS_KEY } from "@/lib/promo";

/**
 * Close button for the promo banner. Remembers the choice in localStorage;
 * the <head> script in the root layout reads it on later page loads.
 */
export default function PromoDismiss() {
  return (
    <button
      type="button"
      aria-label="Close gift card offer"
      className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full p-2 text-cream/75 transition-colors hover:text-cream"
      onClick={() => {
        document.documentElement.setAttribute("data-promo-dismissed", "");
        try {
          localStorage.setItem(PROMO_DISMISS_KEY, giftCardPromo.id);
        } catch {
          // Private mode or storage disabled: it stays closed for this page view.
        }
      }}
    >
      <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden>
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
      </svg>
    </button>
  );
}
