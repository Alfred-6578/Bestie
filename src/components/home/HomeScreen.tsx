"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { ChevronDown, Search, SlidersHorizontal } from "lucide-react";
import { useArea } from "@/components/area/AreaProvider";
import { BasketButton } from "@/components/basket/BasketButton";
import { useBudget } from "@/components/budget/BudgetProvider";
import { LogoMark } from "@/components/brand/Logo";
import { DishCard } from "@/components/food/DishCard";
import { ListingCard } from "@/components/food/ListingCard";
import { VendorCard } from "@/components/food/VendorCard";
import { formatNaira } from "@/lib/format";
import {
  MOCK_EPOCH,
  byDistance,
  getDishes,
  getVendors,
} from "@/lib/mock/queries";
import { getListings, listingTotal } from "@/lib/mock/listings";
import { bestsellerId, dishTotal } from "@/lib/pricing";
import {
  VERTICALS,
  isVertical,
  TILE_ICON,
  type Vertical,
} from "@/lib/verticals";
import type { Dish, DishCategory } from "@/lib/types";
import { useNow } from "@/lib/useNow";
import { Reveal } from "@/components/landing/Reveal";
import { BudgetHero, type HeroTicket } from "./BudgetHero";
import { CategoryCircles, FOOD_ITEMS } from "./CategoryCircles";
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
 * photo cards with quick-add. Bestyy's core stays: the budget leads, cards show "₦X left".
 * Signed-out version (the only one until auth exists).
 */
export function HomeScreen() {
  const { area, openPicker } = useArea();
  const { budget, setBudget } = useBudget();
  const [category, setCategory] = useState<DishCategory | null>(null);

  // The vertical (Eat, Shop, Stay, Watch) lives in the URL (?v=), so it survives a refresh, the back button and sharing.
  const router = useRouter();
  const params = useSearchParams();
  const vParam = params.get("v");
  const vertical: Vertical = isVertical(vParam) ? vParam : "eat";
  const config = VERTICALS[vertical];
  const setVertical = (v: Vertical) =>
    router.replace(v === "eat" ? "/home" : `/home?v=${v}`, { scroll: false });
  // Eat's budget is shared with the rest of the app. The other verticals keep their own, and their own category pick.
  const [otherBudgets, setOtherBudgets] = useState<
    Partial<Record<Vertical, number | null>>
  >({});
  const [otherCats, setOtherCats] = useState<
    Partial<Record<Vertical, string | null>>
  >({});
  const heroBudget =
    vertical === "eat" ? budget : (otherBudgets[vertical] ?? null);
  const setHeroBudget = (b: number | null) =>
    vertical === "eat"
      ? setBudget(b)
      : setOtherBudgets((o) => ({ ...o, [vertical]: b }));

  // Mock timestamps are relative to the client clock; a fixed epoch is used while prerendering.
  const now = useNow() ?? MOCK_EPOCH;
  const dishes = useMemo(() => getDishes(area?.id, now), [area?.id, now]);
  const vendors = useMemo(() => getVendors(area?.id), [area?.id]);

  // "All" shows meals; drinks only appear when the Drinks category is picked.
  const inCategory = (d: Dish) =>
    category ? d.category === category : d.category !== "drinks";
  const rank = (list: Dish[]) =>
    area
      ? byDistance(list)
      : [...list].sort((a, b) => b.popularity - a.popularity);
  const near = area ? "near you" : "in Enugu";

  const available = dishes.filter((d) => d.available && inCategory(d));
  const fits =
    budget !== null
      ? rank(available.filter((d) => dishTotal(d) <= budget))
      : [];
  const popular = dishes
    .filter(inCategory)
    .sort(
      (a, b) =>
        Number(b.available) - Number(a.available) ||
        b.popularity - a.popularity,
    );
  const under = rank(available.filter((d) => d.price <= UNDER_PRICE));
  const openVendors = byDistance(vendors.filter((v) => v.isOpen));
  const cardBudget = budget ?? undefined;
  // Meals (not drinks) at a vendor that fit the budget, delivery included. Vendor-level, so not category-filtered.
  const vendorFits = (vendorId: string) =>
    budget === null
      ? 0
      : dishes.filter(
          (d) =>
            d.vendorId === vendorId &&
            d.available &&
            d.category !== "drinks" &&
            dishTotal(d) <= budget,
        ).length;

  const listingCat = otherCats[vertical] ?? null;
  const listings =
    vertical === "eat"
      ? []
      : getListings(vertical).filter(
          (l) => l.available && (!listingCat || l.category === listingCat),
        );
  const listingFits =
    heroBudget !== null
      ? listings
          .filter((l) => listingTotal(l) <= heroBudget)
          .sort((a, b) => b.popularity - a.popularity)
      : [];
  const listingPopular = [...listings].sort(
    (a, b) => b.popularity - a.popularity,
  );
  const listingTop = [...listings].sort((a, b) => b.rating - a.rating);

  const heroFits = vertical === "eat" ? fits : listingFits;
  const eatTop = (
    budget !== null ? fits : popular.filter((d) => d.available)
  ).find((d) => d.imageUrl);
  const listingTicketSource = (
    heroBudget !== null ? listingFits : listingPopular
  )[0];
  const ticket: HeroTicket | undefined =
    vertical === "eat"
      ? eatTop && {
          key: eatTop.id,
          title: eatTop.name,
          price: eatTop.price,
          left: budget !== null ? budget - dishTotal(eatTop) : null,
          imageUrl: eatTop.imageUrl,
          category: eatTop.category,
        }
      : listingTicketSource && {
          key: listingTicketSource.id,
          title: listingTicketSource.name,
          price: listingTicketSource.price,
          unit: listingTicketSource.unit || undefined,
          left:
            heroBudget !== null
              ? heroBudget - listingTotal(listingTicketSource)
              : null,
          icon: TILE_ICON[listingTicketSource.category],
        };

  return (
    <div className="flex flex-col gap-5 md:gap-8">
      {/* Mobile header + search (desktop uses the top bar) */}
      {/* The header row stays pinned while the page scrolls; the search row scrolls away. */}
      <header className="sticky top-0 z-30 -mx-4 -mt-4 flex items-center gap-2.5 bg-cream-100 px-4 py-3 md:hidden">
        <LogoMark size={36} />
        <button
          type="button"
          onClick={openPicker}
          aria-label={
            area
              ? `Delivering to ${area.name}. Change area`
              : "Choose your area"
          }
          className="min-w-0 flex-1 rounded-control text-left focus-visible:outline-2 focus-visible:outline-primary-600"
        >
          <span className="block text-[11.5px] font-semibold text-ink-muted">
            Deliver to
          </span>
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
            href={vertical === "eat" ? "/browse" : `/browse?v=${vertical}`}
            className="flex h-11.5 min-w-0 flex-1 items-center gap-2.5 rounded-control bg-white px-3.5 text-sm text-ink-muted shadow-card focus-visible:outline-2 focus-visible:outline-primary-600"
          >
            <Search aria-hidden className="size-4.5 shrink-0 text-ink" />
            <span className="truncate">
              {vertical === "eat"
                ? "Search jollof, amala, suya…"
                : `Search ${config.label.toLowerCase()}…`}
            </span>
          </Link>
          <Link
            href={
              vertical === "eat" ? "/browse?filters=1" : `/browse?v=${vertical}`
            }
            aria-label="Filters"
            className="flex size-11.5 shrink-0 items-center justify-center rounded-control bg-white text-ink shadow-card focus-visible:outline-2 focus-visible:outline-primary-600"
          >
            <SlidersHorizontal aria-hidden className="size-5" />
          </Link>
        </div>
      </div>

      {/* On wide screens the first-order promo lives in the sidebar, so the hero spans the width. */}
      <BudgetHero
        vertical={vertical}
        onVerticalChange={setVertical}
        budget={heroBudget}
        onBudgetChange={setHeroBudget}
        fitCount={heroBudget !== null ? heroFits.length : undefined}
        ticket={ticket}
      />

      <div key={`cats-${vertical}`}>
        {vertical === "eat" ? (
          <CategoryCircles
            items={FOOD_ITEMS}
            value={category}
            onChange={(c) => setCategory(c as DishCategory | null)}
          />
        ) : (
          <CategoryCircles
            items={[
              { id: null, label: "All", icon: config.icon },
              ...config.categories.map((c) => ({
                id: c.id,
                label: c.label,
                icon: c.icon,
              })),
            ]}
            value={listingCat}
            onChange={(c) => setOtherCats((o) => ({ ...o, [vertical]: c }))}
          />
        )}
      </div>

      {vertical !== "eat" ? (
        <div
          key={`shelves-${vertical}`}
          className="flex animate-[rise_0.45s_ease-out_both] flex-col gap-5 motion-reduce:animate-none md:gap-8"
        >
          {heroBudget !== null && (
            <Shelf
              viewAllHref={`/browse?v=${vertical}&sort=low`}
              title={`Fits your ${formatNaira(heroBudget)}`}
              subtitle={`${listingFits.length} ${listingFits.length === 1 ? config.fitOne.replace(" fits", "") : config.fitMany.replace(" fit", "")} ${config.fitNote === "per night" ? "per night" : "in Enugu"}`}
              empty={
                <>
                  Nothing under {formatNaira(heroBudget)} right now. Try a
                  higher amount or ask Bestyy.
                </>
              }
            >
              {listingFits.slice(0, SHELF_LIMIT).map((l) => (
                <ListingCard key={l.id} listing={l} budget={heroBudget} />
              ))}
            </Shelf>
          )}
          <Shelf
            title={config.popularTitle}
            subtitle="In Enugu"
            viewAllHref={`/browse?v=${vertical}`}
          >
            {listingPopular.slice(0, SHELF_LIMIT).map((l) => (
              <ListingCard
                key={l.id}
                listing={l}
                budget={heroBudget ?? undefined}
              />
            ))}
          </Shelf>
          <Reveal>
            <Shelf
              title="Top rated"
              subtitle="Loved by Bestyy customers"
              viewAllHref={`/browse?v=${vertical}&sort=rating`}
            >
              {listingTop.slice(0, SHELF_LIMIT).map((l) => (
                <ListingCard
                  key={l.id}
                  listing={l}
                  budget={heroBudget ?? undefined}
                />
              ))}
            </Shelf>
          </Reveal>
        </div>
      ) : (
        <>
          {budget !== null && (
            <Shelf
              title={`Fits your ${formatNaira(budget)}`}
              subtitle={`${fits.length} ${fits.length === 1 ? "meal" : "meals"} ${near}`}
              viewAllHref={`/browse?budget=${budget}`}
              empty={
                <>
                  Nothing under {formatNaira(budget)} right now. Try a higher
                  amount or ask Bestyy.
                </>
              }
            >
              {withBadge(fits.slice(0, SHELF_LIMIT)).map(([d, top]) => (
                <DishCard
                  key={d.id}
                  dish={d}
                  budget={cardBudget}
                  bestseller={top}
                />
              ))}
            </Shelf>
          )}

          <Shelf
            title="Popular in Enugu"
            subtitle={area ? undefined : "Choose your area to see distances"}
            viewAllHref="/browse?sort=popular"
          >
            {withBadge(popular.slice(0, SHELF_LIMIT)).map(([d, top]) => (
              <DishCard
                key={d.id}
                dish={d}
                budget={cardBudget}
                bestseller={top}
              />
            ))}
          </Shelf>

          {/* Phones/tablets: first-order banner sits below "Popular in Enugu". Wide screens show it in the sidebar. */}
          <PromoBanner className="lg:hidden" />

          <Reveal>
            {budget === null && (
              <Shelf
                title={`Under ${formatNaira(UNDER_PRICE)}`}
                subtitle={near === "near you" ? "Nearest first" : undefined}
                viewAllHref={`/browse?max=${UNDER_PRICE}`}
              >
                {withBadge(under.slice(0, SHELF_LIMIT)).map(([d, top]) => (
                  <DishCard key={d.id} dish={d} bestseller={top} />
                ))}
              </Shelf>
            )}
          </Reveal>

          <Reveal>
            <Shelf
              title="Open now"
              viewAllHref="/browse?open=1"
              columns={3}
              itemWidth="vendor"
            >
              {openVendors.slice(0, 6).map((v) => (
                <VendorCard
                  key={v.id}
                  vendor={v}
                  budgetFit={
                    budget !== null
                      ? { budget, count: vendorFits(v.id) }
                      : undefined
                  }
                />
              ))}
            </Shelf>
          </Reveal>
        </>
      )}
    </div>
  );
}
