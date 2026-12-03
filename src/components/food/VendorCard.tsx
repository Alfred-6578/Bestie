"use client";

import Link from "next/link";
import { BadgeCheck, Star } from "lucide-react";
import { formatClock, formatDistance, formatNaira, meals, minutesUntil } from "@/lib/format";
import type { VendorWithDistance } from "@/lib/mock/queries";
import { useNow } from "@/lib/useNow";

/** Show the "Closes in X min" warning inside this window (food takes ~30 min). */
const CLOSING_SOON_MIN = 60;

/** Up to two initials: "Mama Nkechi's Kitchen" → "MN". Stand-in until vendors upload a logo. */
const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter((w) => /^[A-Za-z]/.test(w))
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join("");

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
  const where = vendor.distanceKm !== undefined ? formatDistance(vendor.distanceKm) : vendor.areaName;
  const pickupOnly = vendor.deliveryFee === undefined;
  const minsLeft = now !== null && vendor.isOpen ? minutesUntil(vendor.closesAt, now) : null;
  const closingSoon = minsLeft !== null && minsLeft > 0 && minsLeft <= CLOSING_SOON_MIN;

  return (
    <Link
      href={`/vendors/${vendor.id}`}
      className="flex h-full flex-col overflow-hidden rounded-card bg-white shadow-card transition hover:shadow-float focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600"
    >
      <div aria-hidden className="relative aspect-[2/1] overflow-hidden bg-cream-200 md:aspect-[9/4]">
        {vendor.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element -- mock photos; switch to next/image when real image hosting is decided
          <img src={vendor.imageUrl} alt="" loading="lazy" decoding="async" className="size-full object-cover" />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element -- static cut-out
          <img src="/categories/all.webp" alt="" loading="lazy" decoding="async" className="size-full object-contain p-[10%]" />
        )}
      </div>

      <div className="relative flex flex-1 flex-col px-3 pt-7 pb-3">
        {/* Avatar overlaps the cover's bottom edge. */}
        <span
          aria-hidden
          className="absolute -top-6 left-3 flex size-12 items-center justify-center rounded-full bg-primary-900 text-[15px] font-extrabold tracking-wide text-white ring-3 ring-white"
        >
          {initials(vendor.name)}
        </span>
        {closingSoon && (
          <span className="absolute -top-9 right-2 rounded-tag bg-accent-500 px-1.5 py-0.5 text-[11px] font-extrabold text-ink md:text-[11.5px]">
            Closes in {minsLeft} min
          </span>
        )}

        <p className="flex min-w-0 items-center gap-1 text-[14px] font-extrabold text-ink md:text-[14.5px]">
          <span className="truncate">{vendor.name}</span>
          {vendor.verified && (
            <>
              <BadgeCheck aria-hidden className="size-4 shrink-0 fill-primary-600 text-white" />
              <span className="sr-only">(verified)</span>
            </>
          )}
        </p>

        <p className="mt-1 flex min-w-0 items-center gap-1 text-xs font-bold whitespace-nowrap text-ink">
          <Star aria-hidden className="size-3.5 shrink-0 fill-accent-500 text-accent-500" />
          <span>
            {vendor.rating.toFixed(1)}
            <span className="sr-only"> stars</span>
          </span>
          <span className="truncate font-medium text-ink-muted">
            ({vendor.ratingCount}) · {where}
            {!pickupOnly && vendor.etaMinutes ? ` · ${vendor.etaMinutes} min` : ""}
          </span>
        </p>

        <p className="mt-0.5 truncate text-xs font-medium text-ink-muted tabular-nums">
          from <span className="font-bold text-ink">{formatNaira(vendor.fromPrice)}</span>
          {" · "}
          {pickupOnly ? "Pickup only" : vendor.deliveryFee === 0 ? "Free delivery" : `+${formatNaira(vendor.deliveryFee!)} delivery`}
        </p>

        <p className="mt-auto pt-1.5 text-xs font-extrabold">
          {budgetFit ? (
            budgetFit.count > 0 ? (
              <span className="text-primary-700">
                {meals(budgetFit.count)} under {formatNaira(budgetFit.budget)}
              </span>
            ) : (
              <span className="font-semibold text-ink-muted">Nothing under {formatNaira(budgetFit.budget)}</span>
            )
          ) : (
            <span className="font-semibold text-ink-muted">Open till {formatClock(vendor.closesAt)}</span>
          )}
        </p>
      </div>
    </Link>
  );
}
