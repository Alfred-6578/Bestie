"use client";

import { Minus, Plus, Star } from "lucide-react";
import { useBasket } from "@/components/basket/BasketProvider";
import { Badge } from "@/components/ui/Tag";
import { formatDistance, formatNaira } from "@/lib/format";
import { dishTotal } from "@/lib/pricing";
import type { Dish } from "@/lib/types";
import { useDishDetails } from "./DishDetails";
import { DishThumb } from "./DishThumb";

type DishCardProps = {
  dish: Dish;
  /** When set, shows the running balance on the photo, delivery included: "₦100 left" / "₦300 over". */
  budget?: number;
  /** Shows the "Bestseller" badge. The shelf decides: at most one per row (see bestsellerId). */
  bestseller?: boolean;
};

/** Grows a small control's tap target to ≥44px without changing how it looks. */
const HIT = "relative before:absolute before:-inset-y-[5px] before:inset-x-0 before:content-['']";

/**
 * Warm dish card: white card (8px corners, scale "S") with soft shadow, photo inset 8px
 * (4px corners), badge + balance on the photo. Text: name, vendor, ★ · distance · time,
 * then price with the delivery fee under it, and quick-add that becomes a − qty + stepper.
 */
export function DishCard({ dish, budget, bestseller = false }: DishCardProps) {
  const { add, remove, qtyOf } = useBasket();
  const { openDish } = useDishDetails();
  const soldOut = !dish.available;
  const pickupOnly = dish.deliveryFee === undefined;
  const balance = budget !== undefined ? budget - dishTotal(dish) : undefined;
  const where = dish.distanceKm !== undefined ? formatDistance(dish.distanceKm) : dish.areaName;
  const when = pickupOnly ? "Pickup" : dish.etaMinutes ? `${dish.etaMinutes} min` : null;
  const delivery = pickupOnly ? "Pickup only" : dish.deliveryFee === 0 ? "Free delivery" : `+${formatNaira(dish.deliveryFee!)} delivery`;
  const qty = qtyOf(dish.id);

  return (
    <article className={`flex h-full flex-col relative rounded-card bg-white p-2 pb-3 shadow-card transition-shadow hover:shadow-float cursor-pointer ${soldOut ? "opacity-70" : ""}`}>
      <div className="relative aspect-[10/9] overflow-hidden rounded-media md:aspect-[4/3]">
        <DishThumb imageUrl={dish.imageUrl} category={dish.category} fill dimmed={soldOut} />
        {bestseller && !soldOut && (
          <span className="absolute top-2 left-2">
            <Badge variant="solid">Bestseller</Badge>
          </span>
        )}
        {soldOut ? (
          <span className="absolute bottom-2 left-2 rounded-tag bg-white px-1.5 py-0.5 text-[11px] font-extrabold text-ink md:text-[11.5px]">
            {dish.vendorOpen ? "Sold out today" : "Closed now"}
          </span>
        ) : (
          balance !== undefined && (
            <span
              title="Price + delivery, compared with your budget"
              className={`absolute bottom-2 left-2 rounded-tag bg-white px-1.5 py-0.5 text-[11px] font-extrabold tabular-nums md:text-[11.5px] ${
                balance < 0 ? "text-warning-700" : "text-primary-700"
              }`}
            >
              {balance < 0 ? `⚠ ${formatNaira(-balance)} over` : `${formatNaira(balance)} left`}
            </span>
          )
        )}
      </div>

      <div className="flex flex-1 flex-col px-1 pt-2 md:pt-2.5">
        <h3 className="text-[13.5px] leading-snug font-extrabold text-ink md:text-[14.5px]">
          {/* One real button, stretched over the whole card (the ::after), opens the details sheet.
              The + / stepper sit above it (z-10) and keep working on their own. */}
          <button
            type="button"
            onClick={() => openDish(dish)}
            aria-haspopup="dialog"
            className="line-clamp-2 block rounded-tag text-left after:absolute after:inset-0 after:rounded-card after:content-[''] focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-primary-600"
          >
            {dish.name}
          </button>
        </h3>
        <p className="mt-0.5 truncate text-[11.5px] font-medium text-ink-muted md:text-xs">{dish.vendorName}</p>
        <p className="mt-1 flex min-w-0 items-center gap-1 text-[11.5px] font-bold whitespace-nowrap text-ink md:text-xs">
          <Star aria-hidden className="size-3 shrink-0 fill-accent-500 text-accent-500 md:size-3.5" />
          <span>
            {dish.rating.toFixed(1)}
            <span className="sr-only"> stars</span>
          </span>
          <span className="truncate font-medium text-ink-muted">
            · {where}
            {when && ` · ${when}`}
          </span>
        </p>

        <div className="mt-auto flex items-end justify-between gap-1 pt-2">
          <div className="min-w-0">
            <span className={`block text-base leading-tight font-extrabold tabular-nums md:text-[17px] ${soldOut ? "text-ink-muted line-through" : "text-ink"}`}>
              {formatNaira(dish.price)}
            </span>
            <span className="block truncate text-[11px] font-medium text-ink-muted md:text-[11.5px]">{delivery}</span>
          </div>

          {!soldOut &&
            (qty === 0 ? (
              <button
                type="button"
                onClick={() => add(dish)}
                aria-label={`Add ${dish.name} to basket`}
                className={`relative z-10 flex size-[34px] shrink-0 items-center justify-center rounded-full bg-brand-gradient text-cream-100 transition before:absolute before:-inset-[5px] before:content-[''] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600 active:scale-90`}
              >
                <Plus aria-hidden className="size-5" strokeWidth={2.6} />
              </button>
            ) : (
              <div role="group" aria-label={`${dish.name} in basket`} className="relative z-10 flex h-[34px] shrink-0 items-center rounded-full bg-brand-gradient text-cream-100">
                <button
                  type="button"
                  onClick={() => remove(dish.id)}
                  aria-label={qty === 1 ? `Remove ${dish.name}` : `One less ${dish.name}`}
                  className={`${HIT} flex h-full w-6 items-center justify-center rounded-l-full transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600 active:scale-90`}
                >
                  <Minus aria-hidden className="size-4" strokeWidth={2.6} />
                </button>
                <span aria-live="polite" className="min-w-4 text-center text-sm font-extrabold tabular-nums">
                  {qty}
                </span>
                <button
                  type="button"
                  onClick={() => add(dish)}
                  aria-label={`One more ${dish.name}`}
                  className={`${HIT} flex h-full w-6 items-center justify-center rounded-r-full transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600 active:scale-90`}
                >
                  <Plus aria-hidden className="size-4" strokeWidth={2.6} />
                </button>
              </div>
            ))}
        </div>
      </div>
    </article>
  );
}

/** Loading placeholder with the same footprint as DishCard. */
export function DishCardSkeleton() {
  return (
    <div aria-hidden className="flex flex-col gap-2 rounded-card bg-white p-2 pb-3 shadow-card">
      <div className="aspect-[10/9] animate-pulse rounded-media bg-cream-200 md:aspect-[4/3]" />
      <div className="mx-1 h-4 w-4/5 animate-pulse rounded-tag bg-cream-200" />
      <div className="mx-1 h-3 w-3/5 animate-pulse rounded-tag bg-cream-200" />
      <div className="mx-1 h-5 w-16 animate-pulse rounded-tag bg-cream-200" />
    </div>
  );
}
