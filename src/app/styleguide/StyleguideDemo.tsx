"use client";

import { useState, type ReactNode } from "react";
import { AreaProvider } from "@/components/area/AreaProvider";
import { BasketProvider } from "@/components/basket/BasketProvider";
import { BudgetProvider } from "@/components/budget/BudgetProvider";
import { DishDetailsProvider } from "@/components/food/DishDetails";
import { DishCard, DishCardSkeleton } from "@/components/food/DishCard";
import { DishRow } from "@/components/food/DishRow";
import { VendorCard } from "@/components/food/VendorCard";
import { BudgetHero } from "@/components/home/BudgetHero";
import { CATEGORY_ICONS } from "@/components/illustrations/CategoryIcons";
import { EmptyPlate } from "@/components/illustrations/EmptyPlate";
import { CategoryCircles, FOOD_ITEMS } from "@/components/home/CategoryCircles";
import { PromoBanner } from "@/components/home/PromoBanner";
import { BudgetMeter } from "@/components/ui/BudgetMeter";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { Badge, Tag } from "@/components/ui/Tag";
import { formatNaira } from "@/lib/format";
import { getDishes, getVendors } from "@/lib/mock/queries";
import type { DishCategory } from "@/lib/types";

// Fixed clock so "updated 40m ago" labels are stable in the style guide.
const NOW = new Date("2026-12-01T12:00:00Z");
const DISHES = getDishes("independence-layout", NOW.getTime()).filter((d) => ["d1", "d4", "d6", "d8", "d10"].includes(d.id));
const VENDORS = getVendors("independence-layout").slice(0, 3);

function Section({ title, note, children }: { title: string; note?: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-4 border-t border-cream-200 pt-8">
      <div>
        <h2 className="text-[19px] font-extrabold tracking-[-0.01em] text-ink">{title}</h2>
        {note && <p className="mt-1 max-w-2xl text-sm text-ink-muted">{note}</p>}
      </div>
      {children}
    </section>
  );
}

export function StyleguideDemo() {
  const [budget, setBudget] = useState<number | null>(3000);
  const [category, setCategory] = useState<DishCategory | null>(null);
  const [loading, setLoading] = useState(false);
  const b = budget ?? 3000;

  return (
    <AreaProvider>
      <BudgetProvider>
    <BasketProvider>
      <DishDetailsProvider>
      <div className="flex flex-col gap-10">
        <Section title="Radius scale" note="Varied by element. Buttons and chips are pills; category photos and the logo are circles.">
          <div className="flex flex-wrap items-end gap-6 text-xs font-semibold text-ink-muted">
            {[
              ["rounded-tag", "6 · badges"],
              ["rounded-media", "12 · photos in cards"],
              ["rounded-control", "14 · inputs, icon buttons"],
              ["rounded-card", "18 · cards"],
              ["rounded-box", "22 · hero, promo, nav"],
              ["rounded-t-sheet", "24 · sheet tops"],
            ].map(([cls, label]) => (
              <div key={cls} className="flex flex-col gap-2">
                <div className={`size-20 bg-white shadow-card ${cls}`} />
                {label}
              </div>
            ))}
          </div>
        </Section>

        <Section
          title="Illustrations · style C (draft for review)"
          note="Flat fills, no outlines, one darker shade per object (light from top-left), rounded forms, few detail marks. Always on a coloured surface. Not used in the app yet."
        >
          <div className="flex flex-wrap gap-3">
            {(Object.entries(CATEGORY_ICONS) as [string, (p: { className?: string }) => React.JSX.Element][]).map(([name, Icon]) => (
              <div key={name} className="flex w-28 flex-col items-center gap-2 rounded-card bg-cream-200 p-3 text-xs font-bold text-ink capitalize">
                <Icon className="size-20" />
                {name === "soup" ? "Soups" : name}
              </div>
            ))}
          </div>
          <div className="flex flex-wrap items-end gap-4 rounded-card bg-accent-100 p-4">
            {(Object.values(CATEGORY_ICONS) as ((p: { className?: string }) => React.JSX.Element)[]).map((Icon, i) => (
              <div key={i} className="flex items-end gap-2">
                <Icon className="size-6" />
                <Icon className="size-10" />
              </div>
            ))}
            <span className="text-xs font-semibold text-ink-muted">24px and 40px on peach</span>
          </div>
          <div className="flex max-w-sm flex-col items-center gap-2 rounded-card bg-cream-200 p-6 text-center">
            <EmptyPlate className="size-40" />
            <p className="text-[17px] font-extrabold text-ink">Nothing under ₦800 near you</p>
            <p className="text-sm text-ink-muted">Try a higher budget or ask Bestyy.</p>
          </div>
        </Section>

        <Section title="Budget hero + promo" note="Tap the selected amount again to clear it and see the faded placeholder.">
          <div className="grid gap-4 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <BudgetHero vertical="eat" onVerticalChange={() => {}} budget={budget} onBudgetChange={setBudget} />
            </div>
            <PromoBanner />
          </div>
        </Section>

        <Section title="Category cut-outs">
          <CategoryCircles items={FOOD_ITEMS} value={category} onChange={(c) => setCategory(c as DishCategory | null)} />
        </Section>

        <Section title="Dish cards" note={`Against a ${formatNaira(b)} budget, delivery included. The + adds to the basket and becomes a − qty + stepper. First card shows the row's one Bestseller badge; the last uses the no-photo fallback. Includes over-budget, pickup-only and sold-out.`}>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {DISHES.map((dish, i) => (
              <DishCard key={dish.id} dish={dish} budget={b} bestseller={i === 0} />
            ))}
            <DishCard dish={{ ...DISHES[0], id: "no-photo", name: "Indomie & egg", imageUrl: undefined, category: "snacks" }} budget={b} />
            <DishCardSkeleton />
          </div>
        </Section>

        <Section title="Vendor cards">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {VENDORS.map((v) => (
              <VendorCard key={v.id} vendor={v} />
            ))}
          </div>
        </Section>

        <Section title="Buttons, chips, badges, tags">
          <div className="flex flex-wrap items-center gap-3">
            <Button>Order now</Button>
            <Button size="lg">Confirm &amp; pay ₦2,950</Button>
            <Button variant="secondary">Change something</Button>
            <Button disabled>Disabled</Button>
            <Button
              loading={loading}
              onClick={() => {
                setLoading(true);
                setTimeout(() => setLoading(false), 1500);
              }}
            >
              {loading ? "Paying…" : "Tap for loading"}
            </Button>
          </div>
          <div className="flex flex-wrap gap-2">
            <Chip selected>Open now</Chip>
            <Chip>Pickup</Chip>
            <Chip>Under ₦2,000</Chip>
          </div>
          <div className="flex flex-wrap gap-2">
            <Badge>Bestseller</Badge>
            <Badge variant="light">Popular</Badge>
            <Tag tone="success">Verified</Tag>
            <Tag tone="warning">⚠ ₦300 over budget</Tag>
            <Tag tone="error">Vendor declined</Tag>
            <Tag tone="info">Pickup only</Tag>
            <Tag>Sold out</Tag>
          </div>
        </Section>

        <Section title="Budget meter" note="For the basket and checkout (running balance).">
          <div className="grid max-w-md gap-5 rounded-card bg-white p-4 shadow-card">
            <BudgetMeter spent={2950} budget={b} />
            <BudgetMeter spent={b + 300} budget={b} />
          </div>
        </Section>

        <Section title="Dish rows" note="Compact list rows for basket, chat results and search. Not restyled yet; they get the warm treatment with those screens.">
          <ul className="max-w-xl divide-y divide-cream-200 rounded-card bg-white px-4 shadow-card">
            {DISHES.slice(0, 3).map((dish) => (
              <li key={dish.id}>
                <DishRow dish={dish} budget={b} now={NOW} />
              </li>
            ))}
          </ul>
        </Section>
      </div>
      </DishDetailsProvider>
    </BasketProvider>
      </BudgetProvider>
    </AreaProvider>
  );
}
