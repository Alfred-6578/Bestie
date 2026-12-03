"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ChevronDown, Search, SlidersHorizontal } from "lucide-react";
import { useArea } from "@/components/area/AreaProvider";
import { BasketButton } from "@/components/basket/BasketButton";
import { useBudget } from "@/components/budget/BudgetProvider";
import { LogoMark } from "@/components/brand/Logo";
import { DishCard } from "@/components/food/DishCard";
import { VendorCard } from "@/components/food/VendorCard";
import { formatNaira } from "@/lib/format";
import { MOCK_EPOCH, byDistance, getDishes, getVendors } from "@/lib/mock/queries";
import { bestsellerId, dishTotal } from "@/lib/pricing";
import type { Dish, DishCategory } from "@/lib/types";
import { useNow } from "@/lib/useNow";
import { BudgetHero } from "./BudgetHero";
import { CategoryCircles } from "./CategoryCircles";
import { PromoBanner } from "./PromoBanner";
import { Shelf } from "./Shelf";

const UNDER_PRICE = 2000;
const SHELF_LIMIT = 8;

/** Pairs each dish with whether it gets the row's single "Bestseller" badge. */
const withBadge = (row: Dish[]) => {
  const top = bestsellerId(row);
  return row.map((d) => [d, d.id === top] as const);
};

/**
 * Home, Warm direction: cream background, real food photos, budget hero, category photos,
 * photo cards with quick-add. Bestie's core stays: the budget leads, cards show "₦X left".
 * Signed-out version (the only one until auth exists).
 */
export function HomeScreen() {
  const { area, openPicker } = useArea();
  const { budget, setBudget } = useBudget();
  const [category, setCategory] = useState<DishCategory | null>(null);

  // Mock timestamps are relative to the client clock; a fixed epoch is used while prerendering.
  const now = useNow() ?? MOCK_EPOCH;
  const dishes = useMemo(() => getDishes(area?.id, now), [area?.id, now]);
  const vendors = useMemo(() => getVendors(area?.id), [area?.id]);

  // "All" shows meals; drinks only appear when the Drinks category is picked.
  const inCategory = (d: Dish) => (category ? d.category === category : d.category !== "drinks");
  const rank = (list: Dish[]) => (area ? byDistance(list) : [...list].sort((a, b) => b.popularity - a.popularity));
  const near = area ? "near you" : "in Enugu";

  const available = dishes.filter((d) => d.available && inCategory(d));
  const fits = budget !== null ? rank(available.filter((d) => dishTotal(d) <= budget)) : [];
  const popular = dishes
    .filter(inCategory)
    .sort((a, b) => Number(b.available) - Number(a.available) || b.popularity - a.popularity);
  const under = rank(available.filter((d) => d.price <= UNDER_PRICE));
  const openVendors = byDistance(vendors.filter((v) => v.isOpen));
  const cardBudget = budget ?? undefined;
  // Meals (not drinks) at a vendor that fit the budget, delivery included. Vendor-level, so not category-filtered.
  const vendorFits = (vendorId: string) =>
    budget === null ? 0 : dishes.filter((d) => d.vendorId === vendorId && d.available && d.category !== "drinks" && dishTotal(d) <= budget).length;

  return (
    <div className="flex flex-col gap-5 md:gap-8">
      {/* Mobile header + search (desktop uses the top bar) */}
      {/* The header row stays pinned while the page scrolls; the search row scrolls away. */}
      <header className="sticky top-0 z-30 -mx-4 -mt-4 flex items-center gap-2.5 bg-cream-100 px-4 py-3 md:hidden">
          <LogoMark size={36} />
          <button
            type="button"
            onClick={openPicker}
            aria-label={area ? `Delivering to ${area.name}. Change area` : "Choose your area"}
            className="min-w-0 flex-1 rounded-control text-left focus-visible:outline-2 focus-visible:outline-primary-600"
          >
            <span className="block text-[11.5px] font-semibold text-ink-muted">Deliver to</span>
            <span className="flex items-center gap-1 text-[15px] font-extrabold text-ink">
              <span className="truncate">{area?.name ?? "Choose your area"}</span>
              <ChevronDown aria-hidden className="size-4 shrink-0" />
            </span>
          </button>
          <BasketButton />
        </header>

      <div className="-mt-2 flex flex-col gap-3 md:hidden">
        <div className="flex gap-2.5">
          <Link
            href="/browse"
            className="flex h-11.5 min-w-0 flex-1 items-center gap-2.5 rounded-control bg-white px-3.5 text-sm text-ink-muted shadow-card focus-visible:outline-2 focus-visible:outline-primary-600"
          >
            <Search aria-hidden className="size-4.5 shrink-0 text-ink" />
            <span className="truncate">Search jollof, amala, suya…</span>
          </Link>
          <Link
            href="/browse?filters=1"
            aria-label="Filters"
            className="flex size-11.5 shrink-0 items-center justify-center rounded-control bg-white text-ink shadow-card focus-visible:outline-2 focus-visible:outline-primary-600"
          >
            <SlidersHorizontal aria-hidden className="size-5" />
          </Link>
        </div>
      </div>

      {/* On wide screens the first-order promo lives in the sidebar, so the hero spans the width. */}
      <BudgetHero budget={budget} onBudgetChange={setBudget} fitCount={budget !== null ? fits.length : undefined} />

      <CategoryCircles value={category} onChange={setCategory} />

      {budget !== null && (
        <Shelf
          title={`Fits your ${formatNaira(budget)}`}
          subtitle={`${fits.length} ${fits.length === 1 ? "meal" : "meals"} ${near}`}
          viewAllHref={`/browse?budget=${budget}`}
          empty={<>Nothing under {formatNaira(budget)} right now. Try a higher amount or ask Bestie.</>}
        >
          {withBadge(fits.slice(0, SHELF_LIMIT)).map(([d, top]) => (
            <DishCard key={d.id} dish={d} budget={cardBudget} bestseller={top} />
          ))}
        </Shelf>
      )}

      <Shelf
        title="Popular in Enugu"
        subtitle={area ? undefined : "Choose your area to see distances"}
        viewAllHref="/browse?sort=popular"
      >
        {withBadge(popular.slice(0, SHELF_LIMIT)).map(([d, top]) => (
          <DishCard key={d.id} dish={d} budget={cardBudget} bestseller={top} />
        ))}
      </Shelf>

      {/* Phones/tablets: first-order banner sits below "Popular in Enugu". Wide screens show it in the sidebar. */}
      <PromoBanner className="lg:hidden" />

      {budget === null && (
        <Shelf title={`Under ${formatNaira(UNDER_PRICE)}`} subtitle={near === "near you" ? "Nearest first" : undefined} viewAllHref={`/browse?max=${UNDER_PRICE}`}>
          {withBadge(under.slice(0, SHELF_LIMIT)).map(([d, top]) => (
            <DishCard key={d.id} dish={d} bestseller={top} />
          ))}
        </Shelf>
      )}

      <Shelf title="Open now" viewAllHref="/browse?open=1" columns={3} itemWidth="vendor">
        {openVendors.slice(0, 6).map((v) => (
          <VendorCard key={v.id} vendor={v} budgetFit={budget !== null ? { budget, count: vendorFits(v.id) } : undefined} />
        ))}
      </Shelf>
    </div>
  );
}
