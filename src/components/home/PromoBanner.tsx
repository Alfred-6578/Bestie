import Link from "next/link";

/** First-order offer (orange = selling). Amount is MOCK until the business sets the real offer. */
export function PromoBanner({ className = "" }: { className?: string }) {
  return (
    <section
      aria-label="First order offer"
      className={`grid grid-cols-[1fr_120px] overflow-hidden rounded-box bg-accent-500 text-ink lg:grid-cols-1 lg:grid-rows-[1fr_auto] ${className}`}
    >
      <div className="p-4 lg:p-6">
        <p className="text-[11px] font-extrabold tracking-[0.05em] uppercase">First order</p>
        <p className="mt-1 text-[22px] leading-tight font-extrabold tracking-[-0.02em] lg:text-[26px]">
          ₦500 off
          <br />
          your first meal
        </p>
        <Link
          href="/browse"
          className="mt-3 inline-flex h-9 items-center rounded-button bg-ink px-4 text-[13px] font-extrabold text-white transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
        >
          Order now
        </Link>
      </div>
      {/* Same meal-combo cut-out as the sidebar banner, so the offer looks the same everywhere. */}
      {/* eslint-disable-next-line @next/next/no-img-element -- static cut-out */}
      <img
        src="/promo/combo.webp"
        alt=""
        aria-hidden
        width={480}
        height={445}
        loading="lazy"
        decoding="async"
        className="w-full self-center object-contain py-3 pr-3"
      />
    </section>
  );
}
