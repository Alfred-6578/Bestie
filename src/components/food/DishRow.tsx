import { TimeAgo } from "@/components/ui/TimeAgo";
import { formatDistance, formatNaira } from "@/lib/format";
import type { Dish } from "@/lib/types";
import { DishThumb } from "./DishThumb";

type DishRowProps = {
  dish: Dish;
  /** When set, shows the running balance: "₦500 left" or "₦300 over". */
  budget?: number;
  onSelect?: (dish: Dish) => void;
  /** Pinned clock for the style guide/tests. */
  now?: Date;
};

/**
 * Ledger list row: square thumbnail · name + meta · price (right-aligned) + balance.
 * Interactive only when onSelect is given (avoids buttons that do nothing).
 */
export function DishRow({ dish, budget, onSelect, now }: DishRowProps) {
  const soldOut = !dish.available;
  const balance = budget !== undefined ? budget - dish.price : undefined;
  const where = dish.distanceKm !== undefined ? formatDistance(dish.distanceKm) : dish.areaName;

  const content = (
    <>
      <DishThumb imageUrl={dish.imageUrl} category={dish.category} dimmed={soldOut} />

      <div className="min-w-0">
        <h3 className="line-clamp-2 text-[15px] leading-snug font-bold text-neutral-1000">{dish.name}</h3>
        <p className="mt-0.5 line-clamp-2 text-[12.5px] leading-snug font-medium text-neutral-800">
          {dish.vendorName} · {where}
          {dish.deliveryFee === undefined && " · pickup"}
          {!soldOut && <TimeAgo iso={dish.updatedAt} now={now} prefix=" · " />}
        </p>
      </div>

      <div className="text-right tabular-nums">
        <p className={`text-[17px] font-extrabold ${soldOut ? "text-neutral-800 line-through" : "text-neutral-1000"}`}>
          {formatNaira(dish.price)}
        </p>
        {soldOut ? (
          <p className="text-xs font-bold text-neutral-800">Sold out</p>
        ) : balance !== undefined ? (
          <p className={`text-xs font-bold ${balance < 0 ? "text-warning-700" : "text-primary-700"}`}>
            {balance < 0 ? `⚠ ${formatNaira(-balance)} over` : `${formatNaira(balance)} left`}
          </p>
        ) : null}
      </div>
    </>
  );

  const layout = "grid grid-cols-[64px_minmax(0,1fr)_auto] items-center gap-3.5 py-3.5 text-left";

  if (!onSelect || soldOut) {
    return <div className={`${layout} w-full ${soldOut ? "opacity-60" : ""}`}>{content}</div>;
  }
  return (
    <button
      type="button"
      onClick={() => onSelect(dish)}
      className={`${layout} -mx-2 w-[calc(100%+1rem)] rounded-control px-2 transition focus-visible:outline-2 focus-visible:outline-primary-600`}
    >
      {content}
    </button>
  );
}

/** Loading placeholder with the same footprint as DishRow. */
export function DishRowSkeleton() {
  return (
    <div aria-hidden className="grid grid-cols-[64px_minmax(0,1fr)_auto] items-center gap-3.5 py-3.5">
      <div className="size-16 animate-pulse rounded-media bg-neutral-200" />
      <div className="flex flex-col gap-2">
        <div className="h-4 w-4/5 animate-pulse rounded-tag bg-neutral-200" />
        <div className="h-3 w-3/5 animate-pulse rounded-tag bg-neutral-200" />
      </div>
      <div className="h-5 w-14 animate-pulse rounded-tag bg-neutral-200" />
    </div>
  );
}
