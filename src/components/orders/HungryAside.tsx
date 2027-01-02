"use client";

import { useMemo } from "react";
import { Plus } from "lucide-react";
import { useArea } from "@/components/area/AreaProvider";
import { useBasket } from "@/components/basket/BasketProvider";
import { useBudget } from "@/components/budget/BudgetProvider";
import { useDishDetails } from "@/components/food/DishDetails";
import { DishThumb } from "@/components/food/DishThumb";
import { formatNaira } from "@/lib/format";
import { MOCK_EPOCH, getDishes } from "@/lib/mock/queries";
import { dishTotal } from "@/lib/pricing";
import type { Dish } from "@/lib/types";
import { useNow } from "@/lib/useNow";

function Row({ dish }: { dish: Dish }) {
  const { add, qtyOf } = useBasket();
  const { openDish } = useDishDetails();
  const qty = qtyOf(dish.id);
  return (
    <li className="relative flex items-center gap-3 rounded-card bg-white p-2 shadow-card transition-shadow hover:shadow-float">
      <DishThumb imageUrl={dish.imageUrl} category={dish.category} size={60} />
      <div className="min-w-0 flex-1">
        {/* One real button stretched over the row opens the details sheet; the + sits above it. */}
        <button
          type="button"
          onClick={() => openDish(dish)}
          aria-haspopup="dialog"
          className="line-clamp-2 block rounded-tag text-left text-[13.5px] leading-snug font-extrabold text-ink after:absolute after:inset-0 after:rounded-card after:content-[''] focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-primary-600"
        >
          {dish.name}
        </button>
        <p className="mt-0.5 truncate text-xs text-ink-muted">
          {dish.vendorName}
        </p>
        <p className="mt-0.5 text-sm font-extrabold text-ink tabular-nums">
          {formatNaira(dish.price)}
        </p>
      </div>
      <button
        type="button"
        onClick={() => add(dish)}
        aria-label={
          qty
            ? `Add another ${dish.name} (${qty} in basket)`
            : `Add ${dish.name} to basket`
        }
        className="relative z-10 flex size-[34px] shrink-0 items-center justify-center rounded-full bg-bz-deep text-sm font-extrabold text-white tabular-nums transition before:absolute before:-inset-[5px] before:content-[''] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600 active:scale-90"
      >
        {qty ? qty : <Plus aria-hidden className="size-5" strokeWidth={2.6} />}
      </button>
    </li>
  );
}

/** Large screens: a right-column list of compact meal rows ("Hungry again?" on Orders). Put it in a sticky wrapper. */
export function HungryAside({
  title = "Hungry again?",
  excludeInBasket = false,
}: {
  title?: string;
  excludeInBasket?: boolean;
}) {
  const { area } = useArea();
  const { budget } = useBudget();
  const now = useNow() ?? MOCK_EPOCH;
  // Which dishes are already in the basket (only matters when excludeInBasket is set).
  const { lines } = useBasket();
  const inBasket = useMemo(() => new Set(lines.map((l) => l.dish.id)), [lines]);
  const dishes = useMemo(() => {
    const open = getDishes(area?.id, now).filter(
      (d) =>
        d.available &&
        d.category !== "drinks" &&
        !(excludeInBasket && inBasket.has(d.id)),
    );
    const pool =
      budget !== null ? open.filter((d) => dishTotal(d) <= budget) : open;
    return pool.sort((a, b) => b.popularity - a.popularity).slice(0, 4);
  }, [area?.id, now, budget, excludeInBasket, inBasket]);
  if (dishes.length === 0) return null;
  return (
    <aside aria-labelledby="hungry-aside" className="hidden lg:block">
      <h2
        id="hungry-aside"
        className="text-[19px] font-extrabold tracking-[-0.01em] text-ink"
      >
        {title}
      </h2>
      <p className="mt-0.5 text-[12.5px] font-semibold text-ink-muted">
        {budget !== null
          ? `Meals that fit your ${formatNaira(budget)}`
          : "Popular right now"}
      </p>
      <ul className="mt-3 flex flex-col gap-3">
        {dishes.map((d) => (
          <Row key={d.id} dish={d} />
        ))}
      </ul>
    </aside>
  );
}
