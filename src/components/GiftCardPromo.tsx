import Image from "next/image";
import { giftCardPromo } from "@/lib/promo";

const tiers = [
  { buy: "$50", bonus: "$10" },
  { buy: "$75", bonus: "$15" },
  { buy: "$100", bonus: "$20" },
];

/** Homepage feature for the holiday gift card promo (see src/lib/promo.ts). */
export default function GiftCardPromo() {
  return (
    <section className="promo-section mx-auto max-w-7xl px-4 pt-16 sm:px-6 lg:px-8" aria-labelledby="gift-card-promo">
      <div className="grid overflow-hidden rounded-2xl bg-forest text-cream shadow-hero ring-[3px] ring-cranberry md:grid-cols-[1fr_1.05fr]">
        {/* Photo + gift card illustration */}
        <div className="relative min-h-80 md:min-h-[30rem]">
          <Image
            src="/images/brewery-exterior.webp"
            alt="The red-brick front of Braeloch Brewing"
            fill
            className="object-cover object-[60%_55%]"
            sizes="(min-width: 768px) 50vw, 100vw"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-transparent from-40% to-forest-dark/70" aria-hidden />

          <div className="absolute bottom-3 right-3 h-[136px] w-[200px] origin-bottom-right scale-[0.78] sm:bottom-5 sm:right-5 sm:h-[160px] sm:w-[236px] sm:scale-100" aria-hidden>
            <div className="absolute right-0 top-0 flex h-[104px] w-[164px] rotate-[7deg] items-start justify-between rounded-xl border border-gold-light/60 bg-cranberry px-3 py-2.5 text-cream shadow-[0_12px_24px_rgba(0,0,0,0.35)] sm:h-[124px] sm:w-[196px]">
              <span className="text-[10px] font-bold uppercase tracking-[0.14em]">Bonus card</span>
              <span className="font-display text-2xl font-bold leading-none text-gold-light sm:text-3xl">$10</span>
            </div>
            <div className="absolute bottom-0 left-0 flex h-[104px] w-[164px] flex-col rounded-xl border border-gold/55 bg-gradient-to-br from-[#24472f] to-forest-dark px-3 py-2.5 shadow-[0_12px_24px_rgba(0,0,0,0.35)] sm:h-[124px] sm:w-[196px]">
              <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-gold-light">Gift card</span>
              <Image
                src="/images/logo.webp"
                alt=""
                width={978}
                height={613}
                className="m-auto h-auto w-[96px] sm:w-[112px]"
              />
            </div>
          </div>
        </div>

        {/* Offer details */}
        <div className="promo-stars-top relative px-6 py-9 sm:px-9">
          <div className="relative">
            <p className="text-xs font-semibold uppercase tracking-[0.15em] text-gold-light">
              <span aria-hidden>✦ </span>Holiday gift cards<span aria-hidden> ✦</span>
            </p>
            <h2 id="gift-card-promo" className="mt-2 font-display text-3xl font-bold leading-tight sm:text-4xl">
              Give a round.
              <br />
              Get one on us.
            </h2>
            <p className="mt-4 text-cream/90">
              Buy $50 or more in Braeloch gift cards and get a bonus card worth 20% of your
              purchase. Keep it for yourself or tuck it in with the gift.
            </p>

            <ul className="mt-5 grid grid-cols-3 gap-2" aria-label="Bonus examples">
              {tiers.map((t) => (
                <li key={t.buy} className="rounded-lg border border-cream/20 bg-cream/10 px-2 py-2 text-xs sm:px-3 sm:text-sm">
                  {t.buy}
                  <span className="hidden sm:inline"> in cards</span>
                  <span className="block whitespace-nowrap font-display text-sm font-bold text-gold-light sm:text-lg">
                    +{t.bonus} bonus
                  </span>
                </li>
              ))}
            </ul>

            <ul className="mt-5 space-y-1.5 text-sm">
              {[
                ["", "Gift cards and bonus cards never expire"],
                ["In the taproom:", "bonus card handed to you instantly"],
                ["Online:", "gift card and bonus card arrive together by mail"],
                ["", "Mix and match: two $25 cards count too"],
              ].map(([lead, text]) => (
                <li key={text} className="flex gap-2">
                  <span className="font-bold text-gold-light" aria-hidden>
                    ✓
                  </span>
                  <span>
                    {lead && <strong className="font-semibold text-gold-light">{lead} </strong>}
                    {text}
                  </span>
                </li>
              ))}
            </ul>

            <a
              href={giftCardPromo.shopUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-7 inline-block rounded-full bg-gold px-7 py-3 font-semibold text-forest transition-all hover:-translate-y-1 hover:bg-gold-dark hover:shadow-card-hover"
            >
              Buy a gift card
            </a>
            <p className="mt-4 text-xs text-cream/70">
              Offer ends December 31, 2026. Online: confirm you&rsquo;re 21+, then Gift Cards is
              the first tab in our shop.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
