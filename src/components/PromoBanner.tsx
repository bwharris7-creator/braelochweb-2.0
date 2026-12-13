import { giftCardPromo } from "@/lib/promo";
import PromoDismiss from "./PromoDismiss";

/** Slim, dismissible holiday gift card banner above the site header. */
export default function PromoBanner() {
  return (
    <aside
      aria-label="Holiday gift card offer"
      className="promo-bar promo-stars-edges relative border-t-[3px] border-cranberry bg-forest text-cream"
    >
      <div className="relative mx-auto flex max-w-7xl flex-col items-center justify-center gap-x-4 gap-y-0.5 px-12 py-2.5 text-center text-sm sm:flex-row">
        <p>
          <span aria-hidden>🎁 </span>
          <strong className="font-semibold text-gold-light">Give $50, get $10 free.</strong>
          <span className="hidden md:inline">
            {" "}
            Bonus card instantly in the taproom, by mail online. Through Dec&nbsp;31.
          </span>
        </p>
        <a
          href={giftCardPromo.shopUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="whitespace-nowrap font-semibold underline underline-offset-4 transition-colors hover:text-gold-light"
        >
          Shop gift cards <span aria-hidden>→</span>
        </a>
      </div>
      <PromoDismiss />
    </aside>
  );
}
