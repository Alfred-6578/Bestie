"use client";

import { Plus, Star } from "lucide-react";
import { useBasket } from "@/components/basket/BasketProvider";
import { Badge } from "@/components/ui/Tag";
import { formatNaira } from "@/lib/format";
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
  /** True on the kitchen's own page: only there can you add to the basket. Elsewhere a tap opens the kitchen. */
  inKitchen?: boolean;
  /** On a kitchen's page the kitchen name on every card is redundant: hide it on desktop. */
  hideKitchen?: boolean;
};

/**
 * Warm dish card: white card (8px corners, scale "S") with soft shadow, photo inset 8px
 * (4px corners), badge + balance on the photo. Text: name, vendor, ★ · distance · time,
 * then the price, and (on a kitchen's own page) a + that opens the options sheet.
 */
export function DishCard({
  dish,
  budget,
  bestseller = false,
  hideKitchen = false,
}: DishCardProps) {
  const { qtyOf } = useBasket();
  const { openDish } = useDishDetails();
  const soldOut = !dish.available;
  const pickupOnly = dish.deliveryFee === undefined;
  const balance = budget !== undefined ? budget - dishTotal(dish) : undefined;
  const when = pickupOnly
    ? "Pickup"
    : dish.etaMinutes
      ? `${dish.etaMinutes} min`
      : null;
  const qty = qtyOf(dish.id);

  return (
    <article
      className={`relative flex h-full cursor-pointer flex-col ${soldOut ? "opacity-70" : ""}`}
    >
      <div className="relative aspect-[4/3] overflow-hidden rounded-box">
        <DishThumb
          imageUrl={dish.imageUrl}
          category={dish.category}
          fill
          dimmed={soldOut}
        />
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
              className={`absolute bottom-2 left-2 rounded-md px-2 py-1 text-xs font-extrabold tabular-nums ${
                balance < 0
                  ? "bg-white text-warning-700"
                  : "bg-bz-aqua text-bz-ink"
              }`}
            >
              {balance < 0
                ? `⚠ ${formatNaira(-balance)} over`
                : `${formatNaira(balance)} left`}
            </span>
          )
        )}
        {!soldOut && (
          <button
            type="button"
            onClick={() => openDish(dish)}
            aria-haspopup="dialog"
            aria-label={
              qty > 0
                ? `${dish.name}: ${qty} in basket. Choose options`
                : `Choose options for ${dish.name}`
            }
            className="absolute right-2 bottom-2 z-10 flex h-9 min-w-9 items-center justify-center gap-1 rounded-full bg-white px-2 text-bz-deep shadow-card transition before:absolute before:-inset-[5px] before:content-[''] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600 active:scale-90"
          >
            {qty > 0 && (
              <span className="text-sm font-extrabold tabular-nums">{qty}</span>
            )}
            <Plus aria-hidden className="size-5" strokeWidth={2.6} />
          </button>
        )}
      </div>

      <div className="flex flex-1 flex-col pt-2">
        <h3 className="text-sm leading-snug font-bold text-ink md:text-[15px]">
          {/* One real button, stretched over the whole card (the ::after), opens the details sheet.
              The + sits above it (z-10) and keeps working on its own. */}
          <button
            type="button"
            onClick={() => openDish(dish)}
            aria-haspopup="dialog"
            className="line-clamp-2 block rounded-tag text-left after:absolute after:inset-0 after:rounded-box after:content-[''] focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-primary-600"
          >
            {dish.name}
          </button>
        </h3>
        <p className="mt-0.5 flex min-w-0 items-center gap-1 text-xs font-medium whitespace-nowrap text-ink-muted md:text-[13px]">
          <span
            className={`shrink-0 font-bold tabular-nums ${soldOut ? "line-through" : "text-ink"}`}
          >
            {formatNaira(dish.price)}
          </span>
          <span aria-hidden>·</span>
          <Star
            aria-hidden
            className="size-3 shrink-0 fill-accent-500 text-accent-500"
          />
          <span className="font-bold text-ink">
            {dish.rating.toFixed(1)}
            <span className="sr-only"> stars</span>
          </span>
          {when && <span className="truncate">· {when}</span>}
        </p>
        <p
          className={`mt-0.5 truncate text-xs font-medium text-ink-muted md:text-[13px] ${hideKitchen ? "lg:hidden" : ""}`}
        >
          {dish.vendorName}
        </p>
      </div>
    </article>
  );
}

/** Loading placeholder with the same footprint as DishCard. */
export function DishCardSkeleton() {
  return (
    <div aria-hidden className="flex flex-col gap-2">
      <div className="aspect-[4/3] animate-pulse rounded-box bg-cream-200" />
      <div className="h-4 w-4/5 animate-pulse rounded-tag bg-cream-200" />
      <div className="h-3 w-3/5 animate-pulse rounded-tag bg-cream-200" />
    </div>
  );
}
