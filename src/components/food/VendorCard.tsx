"use client";

import Link from "next/link";
import { BadgeCheck, Star } from "lucide-react";
import { formatClock, formatNaira, meals, minutesUntil } from "@/lib/format";
import type { VendorWithDistance } from "@/lib/mock/queries";
import { useNow } from "@/lib/useNow";

/** Show the "Closes in X min" warning inside this window (food takes ~30 min). */
const CLOSING_SOON_MIN = 60;

type VendorCardProps = {
  vendor: VendorWithDistance;
  /** With a budget set: the budget and how many of this vendor's meals fit it (delivery included). */
  budgetFit?: { budget: number; count: number };
};

/**
 * Warm vendor card: 2:1 cover with a "Closes in X min" tag when relevant, initials avatar on
 * the cover's edge, name + visible verified tick, then
 *   ★ rating (count) · distance · ETA
 *   from ₦X · +₦Y delivery / Pickup only
 *   budget line ("8 meals under ₦3,000") or, without a budget, "Open till 7pm".
 * Links to the vendor page.
 */
export function VendorCard({ vendor, budgetFit }: VendorCardProps) {
  const now = useNow();
  const pickupOnly = vendor.deliveryFee === undefined;
  const minsLeft = now !== null && vendor.isOpen ? minutesUntil(vendor.closesAt, now) : null;
  const closingSoon = minsLeft !== null && minsLeft > 0 && minsLeft <= CLOSING_SOON_MIN;

  const status = !vendor.isOpen
    ? { text: "Closed", tone: "text-ink-muted", dot: "bg-neutral-400" }
    : closingSoon
      ? { text: `Closes in ${minsLeft} min`, tone: "text-warning-700", dot: "bg-warning-700" }
      : { text: `Open · till ${formatClock(vendor.closesAt)}`, tone: "text-primary-700", dot: "bg-primary-600" };

  return (
    <Link
      href={`/vendors/${vendor.id}`}
      className="flex h-full items-center gap-3 rounded-box bg-white p-2.5 shadow-card transition hover:shadow-float focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600"
    >
      <div aria-hidden className="relative size-[88px] shrink-0 overflow-hidden rounded-card bg-cream-200">
        {vendor.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element -- mock photos; switch to next/image when real image hosting is decided
          <img src={vendor.imageUrl} alt="" loading="lazy" decoding="async" className="size-full object-cover" />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element -- static cut-out
          <img src="/categories/all.webp" alt="" loading="lazy" decoding="async" className="size-full object-contain p-[10%]" />
        )}
        {!vendor.isOpen && <span className="absolute inset-0 bg-white/50" />}
      </div>

      <div className="min-w-0 flex-1">
        <p className="flex min-w-0 items-center gap-1 text-[15px] font-extrabold text-ink">
          <span className="truncate">{vendor.name}</span>
          {vendor.verified && (
            <>
              <BadgeCheck aria-hidden className="size-4 shrink-0 fill-primary-600 text-white" />
              <span className="sr-only">(verified)</span>
            </>
          )}
        </p>

        <p className="mt-0.5 flex min-w-0 items-center gap-1 text-[13px] font-medium whitespace-nowrap text-ink-muted">
          <Star aria-hidden className="size-3.5 shrink-0 fill-accent-500 text-accent-500" />
          <span className="font-bold text-ink">
            {vendor.rating.toFixed(1)}
            <span className="sr-only"> stars</span>
          </span>
          <span className="shrink-0">({vendor.ratingCount})</span>
          <span className="truncate">· {pickupOnly ? "Pickup" : vendor.etaMinutes ? `${vendor.etaMinutes} min` : ""}</span>
        </p>

        <p className="mt-0.5 truncate text-[13px] font-medium text-ink-muted tabular-nums">
          {budgetFit ? (
            budgetFit.count > 0 ? (
              <span className="font-bold text-primary-700">
                {meals(budgetFit.count)} under {formatNaira(budgetFit.budget)}
              </span>
            ) : (
              <>Nothing under {formatNaira(budgetFit.budget)}</>
            )
          ) : (
            <>
              {pickupOnly ? "Pickup only" : vendor.deliveryFee === 0 ? "Free delivery" : `${formatNaira(vendor.deliveryFee!)} delivery`}
              {" · from "}
              <span className="font-bold text-ink">{formatNaira(vendor.fromPrice)}</span>
            </>
          )}
        </p>

        <p className={`mt-1 flex items-center gap-1.5 text-xs font-extrabold ${status.tone}`}>
          <span aria-hidden className={`size-[7px] rounded-full ${status.dot}`} />
          {status.text}
        </p>
      </div>
    </Link>
  );
}
