"use client";

import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { useBasket } from "./BasketProvider";

/** Basket icon link with item count; opens the basket page. */
export function BasketButton() {
  const { count } = useBasket();
  return (
    <Link
      href="/basket"
      aria-label={count ? `Basket, ${count} ${count === 1 ? "item" : "items"}` : "Basket, empty"}
      className="relative flex size-11 shrink-0 items-center justify-center rounded-control bg-white text-ink shadow-card transition hover:shadow-float focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600"
    >
      <ShoppingBag aria-hidden className="size-5" />
      {count > 0 && (
        <span
          aria-hidden
          className="absolute -top-1 -right-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-accent-500 px-1 text-[11px] font-extrabold text-ink tabular-nums"
        >
          {count}
        </span>
      )}
    </Link>
  );
}
