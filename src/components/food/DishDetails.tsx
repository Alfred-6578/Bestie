"use client";

import Link from "next/link";
import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { BadgeCheck, ChevronRight, Clock, Minus, Plus, ShieldCheck, Star, Store } from "lucide-react";
import { useArea } from "@/components/area/AreaProvider";
import { useBasket } from "@/components/basket/BasketProvider";
import { useBudget } from "@/components/budget/BudgetProvider";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { BudgetMeter } from "@/components/ui/BudgetMeter";
import { Button } from "@/components/ui/Button";
import { TimeAgo } from "@/components/ui/TimeAgo";
import { formatClock, formatDistance, formatNaira, minutesUntil } from "@/lib/format";
import { getVendor } from "@/lib/mock/queries";
import type { Dish } from "@/lib/types";
import { useNow } from "@/lib/useNow";
import { DishThumb } from "./DishThumb";

/**
 * Dish details: bottom sheet on phones, centred modal on md+ (one <dialog>, mounted once in the
 * customer layout). Any DishCard opens it through `useDishDetails().openDish(dish)`.
 * Extras (extra meat, a drink) are not here yet: the basket can't store options, and showing
 * selectable extras that never reach it would mislead. They arrive with the basket screen.
 */
type DishDetailsContextValue = { openDish: (dish: Dish) => void };

const DishDetailsContext = createContext<DishDetailsContextValue>({ openDish: () => {} });

export const useDishDetails = () => useContext(DishDetailsContext);

export function DishDetailsProvider({ children }: { children: ReactNode }) {
  const [dish, setDish] = useState<Dish | null>(null);
  const [open, setOpen] = useState(false);

  const openDish = useCallback((d: Dish) => {
    setDish(d);
    setOpen(true);
  }, []);
  const value = useMemo(() => ({ openDish }), [openDish]);

  return (
    <DishDetailsContext.Provider value={value}>
      {children}
      <DishSheet dish={dish} open={open} onClose={() => setOpen(false)} />
    </DishDetailsContext.Provider>
  );
}

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter((w) => /^[A-Za-z]/.test(w))
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join("");

function Row({ label, value, strong = false }: { label: string; value: ReactNode; strong?: boolean }) {
  return (
    <div className={`flex items-baseline justify-between gap-3 tabular-nums ${strong ? "text-[15px] font-extrabold text-ink" : "text-sm text-ink-muted"}`}>
      <dt>{label}</dt>
      <dd className={strong ? "" : "font-semibold text-ink"}>{value}</dd>
    </div>
  );
}

function DishSheet({ dish, open, onClose }: { dish: Dish | null; open: boolean; onClose: () => void }) {
  const { area } = useArea();
  const { add, remove, qtyOf } = useBasket();
  const { budget } = useBudget();
  const now = useNow();

  const vendor = dish ? getVendor(dish.vendorId, area?.id) : undefined;

  // Keep the sheet's shell mounted so <dialog> can open/close; render content once a dish is chosen.
  if (!dish) return <BottomSheet open={false} onClose={onClose} title="Dish details" media>{null}</BottomSheet>;

  const qty = qtyOf(dish.id);
  const portions = Math.max(qty, 1);
  const closed = !dish.vendorOpen;
  const soldOut = !dish.available && !closed;
  const unavailable = soldOut || closed;
  const pickupOnly = dish.deliveryFee === undefined;
  const delivery = dish.deliveryFee ?? 0;
  const dishCost = dish.price * portions;
  const total = dishCost + delivery;
  const where = dish.distanceKm !== undefined ? formatDistance(dish.distanceKm) : dish.areaName;
  const minsLeft = vendor && !closed && now !== null ? minutesUntil(vendor.closesAt, now) : null;
  const closingSoon = minsLeft !== null && minsLeft > 0 && minsLeft <= 60;

  const footer = qty === 0 || unavailable ? (
    <Button fullWidth size="lg" disabled={unavailable} onClick={() => add(dish)}>
      {soldOut ? "Sold out today" : closed ? "Closed right now" : `Add to basket · ${formatNaira(dish.price)}`}
    </Button>
  ) : (
    <div className="flex gap-3">
      <div role="group" aria-label={`${dish.name} in basket`} className="flex h-13 shrink-0 items-center rounded-button bg-cream-200 text-ink">
        <button
          type="button"
          onClick={() => remove(dish.id)}
          aria-label={qty === 1 ? `Remove ${dish.name}` : `One less ${dish.name}`}
          className="flex h-full w-12 items-center justify-center rounded-l-button transition focus-visible:outline-2 focus-visible:outline-primary-600 active:scale-90"
        >
          <Minus aria-hidden className="size-5" strokeWidth={2.6} />
        </button>
        <span aria-live="polite" className="min-w-7 text-center text-base font-extrabold tabular-nums">
          {qty}
        </span>
        <button
          type="button"
          onClick={() => add(dish)}
          aria-label={`One more ${dish.name}`}
          className="flex h-full w-12 items-center justify-center rounded-r-button transition focus-visible:outline-2 focus-visible:outline-primary-600 active:scale-90"
        >
          <Plus aria-hidden className="size-5" strokeWidth={2.6} />
        </button>
      </div>
      <Button fullWidth size="lg" onClick={onClose}>
        Done · {formatNaira(dishCost)}
      </Button>
    </div>
  );

  return (
    <BottomSheet open={open} onClose={onClose} title={dish.name} media footer={footer}>
      <div className="relative aspect-[4/3] overflow-hidden bg-cream-200">
        <DishThumb imageUrl={dish.imageUrl} category={dish.category} fill dimmed={soldOut} className="" />
      </div>

      <div className="flex flex-col gap-4 px-5 pt-4 pb-5">
        <div>
          <h2 className="text-[22px] leading-tight font-extrabold tracking-[-0.02em] text-ink">{dish.name}</h2>
          <p className="mt-1 text-[22px] leading-none font-extrabold tabular-nums text-ink">
            {formatNaira(dish.price)}
          </p>
        </div>

        {/* Vendor */}
        <Link
          href={`/vendors/${dish.vendorId}`}
          onClick={onClose}
          className="flex items-center gap-3 rounded-card bg-cream-100 p-3 focus-visible:outline-2 focus-visible:outline-primary-600"
        >
          <span aria-hidden className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary-900 text-sm font-extrabold tracking-wide text-white">
            {initials(dish.vendorName)}
          </span>
          <span className="min-w-0 flex-1">
            <span className="flex min-w-0 items-center gap-1 text-[14.5px] font-extrabold text-ink">
              <span className="truncate">{dish.vendorName}</span>
              {vendor?.verified && (
                <>
                  <BadgeCheck aria-hidden className="size-4 shrink-0 fill-primary-600 text-white" />
                  <span className="sr-only">(verified)</span>
                </>
              )}
            </span>
            <span className="mt-0.5 flex items-center gap-1 text-xs font-bold text-ink">
              <Star aria-hidden className="size-3.5 shrink-0 fill-accent-500 text-accent-500" />
              {dish.rating.toFixed(1)}
              <span className="sr-only"> stars</span>
              <span className="truncate font-medium text-ink-muted">
                ({dish.ratingCount}) · {where}
              </span>
            </span>
          </span>
          <span className="sr-only">View kitchen</span>
          <ChevronRight aria-hidden className="size-5 shrink-0 text-ink-muted" />
        </Link>

        {/* What you'll pay, against the budget */}
        <section aria-label="What you'll pay" className="rounded-card border border-cream-200 p-3.5">
          <dl className="flex flex-col gap-1.5">
            <Row label={portions > 1 ? `Dish × ${portions}` : "Dish"} value={formatNaira(dishCost)} />
            <Row label="Delivery" value={pickupOnly ? "Pickup only" : delivery === 0 ? "Free" : formatNaira(delivery)} />
            <div className="my-1 border-t border-cream-200" />
            <Row label="Total" value={formatNaira(total)} strong />
          </dl>
          <div className="mt-3">
            {budget !== null ? (
              <BudgetMeter spent={total} budget={budget} />
            ) : (
              <p className="text-xs font-medium text-ink-muted">Set a budget on Home and this shows what&apos;s left.</p>
            )}
          </div>
        </section>

        {/* Good to know */}
        <ul className="flex flex-col gap-2.5 text-sm text-ink">
          <li className="flex items-start gap-2.5">
            <Clock aria-hidden className="mt-0.5 size-4.5 shrink-0 text-ink-muted" />
            {pickupOnly ? "Pickup only. Collect it from the kitchen." : dish.etaMinutes ? `Delivery in about ${dish.etaMinutes} min` : "Delivery time varies"}
          </li>
          {vendor && (
            <li className="flex items-start gap-2.5">
              <Store aria-hidden className="mt-0.5 size-4.5 shrink-0 text-ink-muted" />
              <span>
                {closed ? (
                  <>Closed right now. Opens at {formatClock(vendor.opensAt)}.</>
                ) : closingSoon ? (
                  <span className="font-bold text-warning-700">Closes in {minsLeft} min</span>
                ) : (
                  <>Open till {formatClock(vendor.closesAt)}</>
                )}
              </span>
            </li>
          )}
          <li className="flex items-start gap-2.5">
            <ShieldCheck aria-hidden className="mt-0.5 size-4.5 shrink-0 text-ink-muted" />
            <span>
              {soldOut ? "Sold out today. Check back tomorrow." : closed ? "Price from when the kitchen was last open." : (
                <>
                  Price confirmed by the kitchen <TimeAgo iso={dish.updatedAt} />
                </>
              )}
            </span>
          </li>
        </ul>
      </div>
    </BottomSheet>
  );
}
