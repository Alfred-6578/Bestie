"use client";

import Link from "next/link";
import { Check, CircleCheck } from "lucide-react";
import { useBasket } from "@/components/basket/BasketProvider";
import { useBasketSummary } from "@/components/basket/useBasketSummary";
import { useBudget } from "@/components/budget/BudgetProvider";
import { useDishDetails } from "@/components/food/DishDetails";
import { useListingDetails } from "@/components/food/ListingDetails";
import { DishThumb } from "@/components/food/DishThumb";
import { BudgetMeter } from "@/components/ui/BudgetMeter";
import { buttonClasses } from "@/components/ui/Button";
import { TimeAgo } from "@/components/ui/TimeAgo";
import { formatDistance, formatNaira } from "@/lib/format";
import { clockTime, orderProgress, useOrders, type Order } from "@/lib/orders";
import { useNow } from "@/lib/useNow";
import { StepBar } from "@/components/orders/OrderParts";
import { dishTotal } from "@/lib/pricing";
import type { Dish } from "@/lib/types";
import { listingTotal, type Listing } from "@/lib/mock/listings";
import { TILE_ICON } from "@/lib/verticals";

/** One option Bestyy offers: photo, dish, kitchen · distance, price, budget fit, delivery · time, and the two actions. */
export function OptionCard({
  dish,
  onChoose,
}: {
  dish: Dish;
  onChoose: (dish: Dish) => void;
}) {
  const { budget } = useBudget();
  const { qtyOf } = useBasket();
  const { openDish } = useDishDetails();
  const balance = budget !== null ? budget - dishTotal(dish) : undefined;
  const where =
    dish.distanceKm !== undefined
      ? formatDistance(dish.distanceKm)
      : dish.areaName;
  const delivery =
    dish.deliveryFee === undefined
      ? "Pickup only"
      : dish.deliveryFee === 0
        ? "Free delivery"
        : `+${formatNaira(dish.deliveryFee)} delivery`;
  const inBasket = qtyOf(dish.id);
  const unavailable = !dish.available;

  return (
    <li
      className={`rounded-card bg-white p-3 shadow-card ${unavailable ? "opacity-80" : ""}`}
    >
      <div className="flex gap-3">
        <DishThumb
          imageUrl={dish.imageUrl}
          category={dish.category}
          size={84}
          dimmed={unavailable}
        />
        <div className="min-w-0 flex-1">
          <p className="line-clamp-2 text-[14.5px] leading-snug font-extrabold text-ink">
            {dish.name}
          </p>
          <p className="mt-0.5 truncate text-xs text-ink-muted">
            {dish.vendorName} · {where}
          </p>
          <p className="mt-1 flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
            <span className="text-[17px] font-extrabold text-ink tabular-nums">
              {formatNaira(dish.price)}
            </span>
            {balance !== undefined && !unavailable && (
              <span
                className={`text-xs font-extrabold tabular-nums ${balance < 0 ? "text-warning-700" : "text-primary-700"}`}
              >
                {balance < 0
                  ? `⚠ ${formatNaira(-balance)} over budget`
                  : `${formatNaira(balance)} left`}
              </span>
            )}
            {unavailable && (
              <span className="text-xs font-extrabold text-warning-700">
                {dish.vendorOpen ? "Sold out today" : "Closed now"}
              </span>
            )}
          </p>
          <p className="mt-0.5 text-xs text-ink-muted">
            {delivery}
            {dish.deliveryFee !== undefined && dish.etaMinutes
              ? ` · ${dish.etaMinutes} min`
              : ""}
            {!unavailable && (
              <TimeAgo iso={dish.updatedAt} prefix=" · price checked " />
            )}
          </p>
        </div>
      </div>
      <div className="mt-3 flex gap-2">
        <button
          type="button"
          disabled={unavailable}
          onClick={() => onChoose(dish)}
          className={`${buttonClasses({ size: "md" })} flex-1`}
        >
          {inBasket > 0 ? (
            <>
              <Check aria-hidden className="size-4" strokeWidth={3} />
              In basket · add another
            </>
          ) : (
            "Choose this"
          )}
        </button>
        <button
          type="button"
          onClick={() => openDish(dish)}
          aria-haspopup="dialog"
          className={buttonClasses({ variant: "secondary", size: "md" })}
        >
          Details
        </button>
      </div>
    </li>
  );
}

/** One Shop, Stay or Watch option Bestyy offers: icon tile, name, provider, price, budget fit, and a button that opens its details. */
export function ListingOption({
  listing,
  budget,
}: {
  listing: Listing;
  budget: number | null;
}) {
  const { openListing } = useListingDetails();
  const Icon = TILE_ICON[listing.category];
  const balance = budget !== null ? budget - listingTotal(listing) : undefined;
  return (
    <li className="rounded-card bg-white p-3 shadow-card">
      <div className="flex gap-3">
        <span
          aria-hidden
          className="relative flex size-[84px] shrink-0 items-center justify-center overflow-hidden rounded-media bg-accent-100"
        >
          {listing.imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element -- mock/static photo
            <img
              src={listing.imageUrl}
              alt=""
              className="size-full object-cover"
            />
          ) : (
            Icon && <Icon className="size-9 text-bz-deep" strokeWidth={1.5} />
          )}
        </span>
        <div className="min-w-0 flex-1">
          <p className="line-clamp-2 text-[14.5px] leading-snug font-extrabold text-ink">
            {listing.name}
          </p>
          <p className="mt-0.5 truncate text-xs text-ink-muted">
            {listing.provider} · {listing.area}
          </p>
          <p className="mt-1 flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
            <span className="text-[17px] font-extrabold text-ink tabular-nums">
              {formatNaira(listing.price)}
              {listing.unit && (
                <span className="ml-1 text-xs font-semibold text-ink-muted">
                  {listing.unit}
                </span>
              )}
            </span>
            {balance !== undefined && (
              <span
                className={`text-xs font-extrabold tabular-nums ${balance < 0 ? "text-warning-700" : "text-primary-700"}`}
              >
                {balance < 0
                  ? `⚠ ${formatNaira(-balance)} over budget`
                  : `${formatNaira(balance)} left`}
              </span>
            )}
          </p>
          <p className="mt-0.5 line-clamp-1 text-xs text-ink-muted">
            ★ {listing.rating.toFixed(1)} ({listing.ratingCount}) ·{" "}
            {listing.meta}
          </p>
        </div>
      </div>
      <button
        type="button"
        onClick={() => openListing(listing, budget ?? undefined)}
        aria-haspopup="dialog"
        className={`${buttonClasses({ size: "md" })} mt-3 w-full`}
      >
        View details
      </button>
    </li>
  );
}

/**
 * The explicit yes: what that kitchen's order comes to, against the budget. Reads the live basket, so
 * it stays right if the basket changes. Nothing is charged until the person checks out and pays.
 */
export function ConfirmCard({
  vendorId,
  since,
  onChange,
}: {
  vendorId: string;
  since: number;
  onChange: () => void;
}) {
  const { groups } = useBasketSummary();
  const { budget } = useBudget();
  const { orders } = useOrders();
  const g = groups.find((x) => x.vendorId === vendorId);

  // Paid since this card appeared? Then the card becomes the order's live status.
  const paid = orders.find(
    (o) => o.vendorId === vendorId && o.placedAt >= since,
  );
  if (paid) return <OrderStatusCard order={paid} />;

  if (!g) {
    return (
      <p className="rounded-card bg-white p-3 text-sm text-ink-muted shadow-card">
        That order is no longer in your basket.
      </p>
    );
  }
  return (
    <div className="rounded-card bg-white p-3.5 shadow-card">
      <p className="text-[15px] font-extrabold text-ink">{g.name}</p>
      <p className="mt-0.5 text-xs text-ink-muted">
        {g.count} {g.count === 1 ? "item" : "items"} ·{" "}
        {g.choice === "delivery"
          ? `delivery${g.etaMinutes ? ` in about ${g.etaMinutes} min` : ""}`
          : "pickup"}
      </p>
      <dl className="mt-3 flex flex-col gap-1 text-sm tabular-nums">
        <div className="flex justify-between gap-3 text-ink-muted">
          <dt>Items</dt>
          <dd className="font-semibold text-ink">
            {formatNaira(g.itemsTotal)}
          </dd>
        </div>
        <div className="flex justify-between gap-3 text-ink-muted">
          <dt>Delivery</dt>
          <dd className="font-semibold text-ink">
            {g.choice === "pickup" || g.charge === 0
              ? "Free"
              : formatNaira(g.charge)}
          </dd>
        </div>
        <div className="flex justify-between gap-3 text-ink-muted">
          <dt>Service fee</dt>
          <dd className="font-semibold text-ink">{formatNaira(g.service)}</dd>
        </div>
        {g.discount > 0 && (
          <div className="flex justify-between gap-3 text-ink-muted">
            <dt>Discount</dt>
            <dd className="font-bold text-primary-700">
              −{formatNaira(g.discount)}
            </dd>
          </div>
        )}
        <div className="mt-1 flex justify-between gap-3 border-t border-cream-200 pt-2 text-base font-extrabold text-ink">
          <dt>Total</dt>
          <dd>{formatNaira(g.total)}</dd>
        </div>
      </dl>
      {budget !== null && (
        <div className="mt-3">
          <BudgetMeter spent={g.total} budget={budget} />
        </div>
      )}
      <div className="mt-3 flex flex-col gap-2 sm:flex-row">
        {g.blocked ? (
          <p className="flex-1 rounded-control bg-accent-100 px-3 py-2 text-[13px] font-semibold text-ink">
            This kitchen can&apos;t take the order right now. Change something.
          </p>
        ) : (
          <Link
            href={`/checkout?kitchen=${encodeURIComponent(vendorId)}`}
            className={`${buttonClasses({ size: "md" })} sm:flex-1`}
          >
            Check out · {formatNaira(g.total)}
          </Link>
        )}
        <button
          type="button"
          onClick={onChange}
          className={`${buttonClasses({ variant: "secondary", size: "md" })} sm:flex-1`}
        >
          Change something
        </button>
      </div>
      <p className="mt-2.5 text-xs text-ink-muted">
        Bestyy never orders without your OK. Nothing is charged until you pay.
      </p>
    </div>
  );
}

/** "Bestyy is typing": three dots, announced politely for screen readers. */
export function TypingBubble() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex w-fit items-center gap-1.5 rounded-card bg-white px-4 py-3.5 shadow-card"
    >
      <span className="sr-only">Bestyy is typing</span>
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          aria-hidden
          className="size-2 animate-bounce rounded-full bg-ink-muted motion-reduce:animate-none"
          style={{ animationDelay: `${i * 140}ms` }}
        />
      ))}
    </div>
  );
}

/** After paying: the order's live status, right in the conversation. */
export function OrderStatusCard({ order }: { order: Order }) {
  const now = useNow();
  if (now === null) return null;
  const p = orderProgress(order, now);
  return (
    <div className="rounded-card bg-white p-3.5 shadow-card">
      <p className="flex items-center gap-1.5 text-xs font-extrabold tracking-[0.04em] text-primary-700 uppercase">
        <CircleCheck aria-hidden className="size-4" />
        Order placed
      </p>
      <p className="mt-1.5 text-[15px] font-extrabold text-ink">
        {order.vendorName}
      </p>
      <p className="mt-0.5 text-xs text-ink-muted">
        {order.id} ·{" "}
        <span className="font-bold text-ink tabular-nums">
          {formatNaira(order.total)}
        </span>{" "}
        paid
      </p>
      <div className="mt-3 flex items-baseline justify-between gap-3">
        <p className="text-[15px] font-extrabold text-primary-700">
          {p.current.label}
        </p>
        <p className="shrink-0 text-sm font-extrabold text-ink tabular-nums">
          {p.finished
            ? ""
            : p.delivery
              ? `Arrives about ${clockTime(p.doneAt)}`
              : p.current.key === "ready"
                ? "Ready now"
                : `Ready about ${clockTime(order.placedAt + 15 * 60000)}`}
        </p>
      </div>
      <div className="mt-2">
        <StepBar steps={p.steps} />
      </div>
      <Link
        href={`/orders/${order.id}`}
        className={`${buttonClasses({ size: "md", fullWidth: true })} mt-3`}
      >
        Track order
      </Link>
    </div>
  );
}
