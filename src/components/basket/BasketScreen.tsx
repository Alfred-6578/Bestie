"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  BadgeCheck,
  ChevronRight,
  Minus,
  Plus,
  ShoppingBag,
  Tag,
  Trash2,
  X,
} from "lucide-react";
import { useArea } from "@/components/area/AreaProvider";
import { useBudget } from "@/components/budget/BudgetProvider";
import { DishCard } from "@/components/food/DishCard";
import { DishThumb } from "@/components/food/DishThumb";
import { Shelf } from "@/components/home/Shelf";
import { HungryAside } from "@/components/orders/HungryAside";
import { Button, buttonClasses } from "@/components/ui/Button";
import { formatClock, formatNaira, minutesUntil } from "@/lib/format";
import { MOCK_EPOCH, getDishes } from "@/lib/mock/queries";
import { PROMOS, dishTotal, type PromoCode } from "@/lib/pricing";
import type { Dish } from "@/lib/types";
import { useNow } from "@/lib/useNow";
import { useBasket } from "./BasketProvider";
import { useBasketSummary, type Group } from "./useBasketSummary";

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter((w) => /^[A-Za-z]/.test(w))
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join("");

export function SummaryRow({
  label,
  value,
  strong = false,
  tone,
}: {
  label: string;
  value: ReactNode;
  strong?: boolean;
  tone?: "good";
}) {
  return (
    <div
      className={`flex items-baseline justify-between gap-3 tabular-nums ${strong ? "text-base font-extrabold text-ink" : "text-sm text-ink-muted"}`}
    >
      <dt>{label}</dt>
      <dd
        className={
          strong
            ? ""
            : tone === "good"
              ? "font-bold text-primary-700"
              : "font-semibold text-ink"
        }
      >
        {value}
      </dd>
    </div>
  );
}

/** − qty +, where − becomes a bin at 1. Same teal-free neutral style as the dish sheet. */
function Stepper({
  lineKey,
  dish,
  qty,
}: {
  lineKey: string;
  dish: Dish;
  qty: number;
}) {
  const { bump } = useBasket();
  return (
    <div
      role="group"
      aria-label={`${dish.name} quantity`}
      className="flex h-8 items-center rounded-button bg-cream-200 text-ink"
    >
      <button
        type="button"
        onClick={() => bump(lineKey, -1)}
        aria-label={qty === 1 ? `Remove ${dish.name}` : `One less ${dish.name}`}
        className="relative flex h-full w-8 items-center justify-center rounded-l-button transition before:absolute before:-inset-y-[6px] before:inset-x-0 before:content-[''] focus-visible:outline-2 focus-visible:outline-primary-600 active:scale-90"
      >
        {qty === 1 ? (
          <Trash2 aria-hidden className="size-4" />
        ) : (
          <Minus aria-hidden className="size-4" strokeWidth={2.6} />
        )}
      </button>
      <span
        aria-live="polite"
        className="min-w-6 text-center text-sm font-extrabold tabular-nums"
      >
        {qty}
      </span>
      <button
        type="button"
        onClick={() => bump(lineKey, 1)}
        aria-label={`One more ${dish.name}`}
        className="relative flex h-full w-8 items-center justify-center rounded-r-button transition before:absolute before:-inset-y-[6px] before:inset-x-0 before:content-[''] focus-visible:outline-2 focus-visible:outline-primary-600 active:scale-90"
      >
        <Plus aria-hidden className="size-4" strokeWidth={2.6} />
      </button>
    </div>
  );
}

function LineRow({ line }: { line: Group["lines"][number] }) {
  const { dish, qty, unit, summary, key } = line;
  return (
    <li className="flex gap-3 py-3">
      <DishThumb
        imageUrl={dish.imageUrl}
        category={dish.category}
        size={64}
        dimmed={!dish.available}
      />
      <div className="min-w-0 flex-1">
        <p className="line-clamp-2 text-[14px] leading-snug font-extrabold text-ink">
          {dish.name}
        </p>
        <p className="mt-0.5 text-xs font-medium text-ink-muted tabular-nums">
          {formatNaira(unit)} each
        </p>
        {summary.length > 0 && (
          <p className="mt-0.5 text-xs leading-snug font-medium text-ink-muted">
            {summary.join(" · ")}
          </p>
        )}
        {!dish.available && (
          <p className="mt-0.5 text-xs font-bold text-warning-700">
            {dish.vendorOpen ? "Sold out today" : "Closed now"} · remove it to
            continue
          </p>
        )}
        <div className="mt-2 flex items-center justify-between gap-3">
          <Stepper lineKey={key} dish={dish} qty={qty} />
          <span className="text-[15px] font-extrabold text-ink tabular-nums">
            {formatNaira(unit * qty)}
          </span>
        </div>
      </div>
    </li>
  );
}

function KitchenCard({ group }: { group: Group }) {
  const { setFulfilment } = useBasket();
  const now = useNow();
  const canDeliver = group.deliveryFee !== undefined;
  const minsLeft =
    group.isOpen && group.closesAt && now !== null
      ? minutesUntil(group.closesAt, now)
      : null;
  const closingSoon = minsLeft !== null && minsLeft > 0 && minsLeft <= 60;

  return (
    <section
      aria-label={group.name}
      className="rounded-card bg-white p-3.5 shadow-card md:p-4"
    >
      <Link
        href={`/vendors/${group.vendorId}`}
        aria-label={`${group.name}: see the menu`}
        className="-m-1.5 flex items-center gap-3 rounded-card p-1.5 transition-colors hover:bg-cream-100 focus-visible:outline-2 focus-visible:outline-primary-600"
      >
        <span
          aria-hidden
          className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary-900 text-sm font-extrabold tracking-wide text-white"
        >
          {initials(group.name)}
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="flex min-w-0 items-center gap-1 text-[15px] font-extrabold text-ink">
            <span className="truncate">{group.name}</span>
            {group.verified && (
              <>
                <BadgeCheck
                  aria-hidden
                  className="size-4 shrink-0 fill-primary-600 text-white"
                />
                <span className="sr-only">(verified)</span>
              </>
            )}
          </h2>
          <p className="mt-0.5 text-xs font-medium text-ink-muted">
            {closingSoon ? (
              <span className="font-bold text-warning-700">
                Closes in {minsLeft} min
              </span>
            ) : group.isOpen && group.closesAt ? (
              <>Open till {formatClock(group.closesAt)}</>
            ) : (
              "Closed right now"
            )}
          </p>
        </div>
        <ChevronRight aria-hidden className="size-5 shrink-0 text-ink-muted" />
      </Link>

      {!group.isOpen && (
        <p className="mt-3 rounded-control bg-accent-100 px-3 py-2 text-[13px] font-semibold text-ink">
          This kitchen is closed
          {group.opensAt ? ` until ${formatClock(group.opensAt)}` : ""}. Remove
          these items to check out, or come back then.
        </p>
      )}

      {/* Delivery or pickup, per kitchen */}
      <div className="mt-3">
        {canDeliver ? (
          <div
            role="group"
            aria-label={`${group.name}: delivery or pickup`}
            className="flex rounded-button bg-cream-200 p-0.5 text-[13px] font-bold"
          >
            {(["delivery", "pickup"] as const).map((v) => (
              <button
                key={v}
                type="button"
                aria-pressed={group.choice === v}
                onClick={() => setFulfilment(group.vendorId, v)}
                className={`h-8 flex-1 rounded-[4px] px-3 transition focus-visible:outline-2 focus-visible:outline-primary-600 ${
                  group.choice === v
                    ? "bg-white text-ink shadow-card"
                    : "text-ink-muted"
                }`}
              >
                {v === "delivery"
                  ? `Delivery${group.etaMinutes ? ` · ${group.etaMinutes} min` : ""}`
                  : "Pickup"}
              </button>
            ))}
          </div>
        ) : (
          <p className="rounded-button bg-cream-200 px-3 py-2 text-[13px] font-bold text-ink-muted">
            Pickup only. Collect it from the kitchen.
          </p>
        )}
      </div>

      <ul className="mt-1 divide-y divide-cream-200">
        {group.lines.map((l) => (
          <LineRow key={l.key} line={l} />
        ))}
      </ul>

      {/* This kitchen's own order */}
      <div className="border-t border-cream-200 pt-3">
        <dl className="flex flex-col gap-1.5">
          <SummaryRow
            label={`Items (${group.count})`}
            value={formatNaira(group.itemsTotal)}
          />
          <SummaryRow
            label="Delivery"
            value={
              group.choice === "pickup" || group.charge === 0
                ? "Free"
                : formatNaira(group.charge)
            }
          />
          <SummaryRow label="Service fee" value={formatNaira(group.service)} />
          {group.discount > 0 && (
            <SummaryRow
              label="First-order discount"
              value={`−${formatNaira(group.discount)}`}
              tone="good"
            />
          )}
          <div className="my-1 border-t border-cream-200" />
          <SummaryRow label="Total" value={formatNaira(group.total)} strong />
        </dl>
        <div className="mt-4">
          {group.blocked ? (
            <Button size="lg" fullWidth disabled>
              Remove unavailable items
            </Button>
          ) : (
            <Link
              href={`/checkout?kitchen=${encodeURIComponent(group.vendorId)}`}
              className={buttonClasses({ size: "lg", fullWidth: true })}
            >
              Checkout · {formatNaira(group.total)}
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}

function PromoBox({ groups }: { groups: Group[] }) {
  const { promo, applyPromo, clearPromo } = useBasket();
  const [draft, setDraft] = useState("");
  const [error, setError] = useState<string | null>(null);

  if (promo && promo in PROMOS) {
    const p = PROMOS[promo as PromoCode];
    const given = groups.find((g) => g.discount > 0);
    const best = groups.reduce((m, g) => Math.max(m, g.itemsTotal), 0);
    return (
      <div className="flex items-center gap-3 rounded-card bg-accent-100 p-3">
        <Tag aria-hidden className="size-5 shrink-0 text-accent-800" />
        <div className="min-w-0 flex-1 text-[13px]">
          <p className="font-extrabold text-ink">{promo}</p>
          <p className="font-medium text-ink-muted">
            {given
              ? `${formatNaira(p.off)} off applied to ${given.name} (first order only)`
              : `Needs ${formatNaira(p.minItems)} of food from one kitchen. Add ${formatNaira(Math.max(p.minItems - best, 0))} more at one kitchen to use it.`}
          </p>
        </div>
        <button
          type="button"
          onClick={clearPromo}
          aria-label={`Remove code ${promo}`}
          className="flex size-8 shrink-0 items-center justify-center rounded-control text-ink-muted focus-visible:outline-2 focus-visible:outline-primary-600"
        >
          <X aria-hidden className="size-4" />
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!draft.trim()) return;
        if (applyPromo(draft)) {
          setDraft("");
          setError(null);
        } else setError("That code isn't valid.");
      }}
    >
      <label htmlFor="promo-code" className="sr-only">
        Promo code
      </label>
      <div className="flex gap-2">
        <input
          id="promo-code"
          value={draft}
          onChange={(e) => {
            setDraft(e.target.value);
            setError(null);
          }}
          autoCapitalize="characters"
          autoComplete="off"
          placeholder="Promo code"
          aria-describedby={error ? "promo-error" : undefined}
          aria-invalid={error ? true : undefined}
          className="h-11 min-w-0 flex-1 rounded-control border border-neutral-300 bg-white px-3 text-sm font-semibold uppercase placeholder:font-medium placeholder:normal-case placeholder:text-neutral-500 focus:border-primary-600 focus:outline-none"
        />
        <Button type="submit" variant="secondary" disabled={!draft.trim()}>
          Apply
        </Button>
      </div>
      {error && (
        <p
          id="promo-error"
          className="mt-1.5 text-xs font-semibold text-warning-700"
        >
          {error}
        </p>
      )}
    </form>
  );
}

function EmptyBasket({ budget }: { budget: number | null }) {
  const { area } = useArea();
  const now = useNow() ?? MOCK_EPOCH;
  const suggestions = useMemo(() => {
    const open = getDishes(area?.id, now).filter(
      (d) => d.available && d.category !== "drinks",
    );
    const pool =
      budget !== null ? open.filter((d) => dishTotal(d) <= budget) : open;
    return pool.sort((a, b) => b.popularity - a.popularity).slice(0, 4);
  }, [area?.id, now, budget]);

  return (
    <div className="flex flex-col gap-6 md:gap-8">
      {/* A card of its own, 75% of the screen height, so the message is the page's main content. */}
      <div className="flex min-h-[75dvh] flex-col items-center justify-center rounded-box bg-white px-6 py-10 text-center shadow-card">
        {/* Calm, not another food picture: the promo and cards already show plenty of food. */}
        <span
          aria-hidden
          className="flex size-28 items-center justify-center rounded-full bg-cream-200 text-ink-muted md:size-32"
        >
          <ShoppingBag className="size-12 md:size-14" strokeWidth={1.5} />
        </span>
        <h1 className="mt-5 text-2xl font-extrabold tracking-tight text-ink md:text-[28px]">
          Your basket is empty
        </h1>
        <p className="mt-1.5 max-w-xs text-[15px] text-balance text-ink-muted">
          Add a meal and it shows up here.
        </p>
        <Link href="/home" className={`${buttonClasses({ size: "lg" })} mt-6`}>
          Browse meals
        </Link>
      </div>
      {suggestions.length > 0 && (
        <Shelf
          title={
            budget !== null
              ? `Fits your ${formatNaira(budget)}`
              : "Popular right now"
          }
        >
          {suggestions.map((d) => (
            <DishCard key={d.id} dish={d} budget={budget ?? undefined} />
          ))}
        </Shelf>
      )}
    </div>
  );
}

export function BasketScreen() {
  const { ready, clear, removeKitchen } = useBasket();
  const { budget } = useBudget();
  const { groups: allGroups, count: allCount } = useBasketSummary();
  // ?kitchen=<id> (from a kitchen page's "View basket") shows only that kitchen's order.
  const kitchenId = useSearchParams().get("kitchen");
  const focus = kitchenId
    ? allGroups.find((g) => g.vendorId === kitchenId)
    : undefined;
  const groups = focus ? [focus] : allGroups;
  const count = focus ? focus.count : allCount;
  const otherKitchens = focus ? allGroups.length - 1 : 0;
  const [confirmClear, setConfirmClear] = useState(false);
  const clearTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(clearTimer.current), []);

  if (!ready) {
    return (
      <div aria-hidden className="mx-auto flex max-w-3xl flex-col gap-3">
        <div className="h-8 w-40 animate-pulse rounded-tag bg-cream-200" />
        <div className="h-64 animate-pulse rounded-card bg-cream-200" />
      </div>
    );
  }
  if (count === 0) return <EmptyBasket budget={budget} />;

  return (
    <div className="mx-auto max-w-3xl pb-6 md:pb-10 lg:max-w-none">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-[22px] font-extrabold tracking-tight text-ink md:text-3xl">
            {focus ? "Your order" : "Your basket"}
          </h1>
          <p className="mt-0.5 text-sm text-ink-muted">
            {focus ? (
              <>
                {count} {count === 1 ? "item" : "items"}
              </>
            ) : (
              <>
                {count} {count === 1 ? "item" : "items"} from {groups.length}{" "}
                {groups.length === 1 ? "kitchen" : "kitchens"}
              </>
            )}
          </p>
          {focus && otherKitchens > 0 && (
            <Link
              href="/basket"
              className="mt-1 inline-block text-sm font-bold text-primary-700 underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-primary-600"
            >
              {otherKitchens} more{" "}
              {otherKitchens === 1 ? "kitchen" : "kitchens"} in your basket
            </Link>
          )}
        </div>
        <button
          type="button"
          onClick={() => {
            if (confirmClear) {
              clearTimeout(clearTimer.current);
              setConfirmClear(false);
              if (focus) removeKitchen(focus.vendorId);
              else clear();
            } else {
              setConfirmClear(true);
              clearTimer.current = setTimeout(
                () => setConfirmClear(false),
                3000,
              );
            }
          }}
          className={`-mt-0.5 shrink-0 rounded-control px-2 py-1.5 text-sm font-bold focus-visible:outline-2 focus-visible:outline-primary-600 ${confirmClear ? "text-warning-700" : "text-ink-muted"}`}
        >
          {confirmClear
            ? "Tap again to clear"
            : focus
              ? "Clear this order"
              : "Clear basket"}
        </button>
      </div>

      {groups.length > 1 && (
        <p className="mt-2 text-sm text-ink-muted">
          Each kitchen is paid for separately, with its own delivery fee and
          total. Once you pay one, the others stay here.
        </p>
      )}

      {/* Phones: promo on top, then the kitchens. lg+: kitchens left, promo + suggestions in a sticky right column. */}
      <div className="mt-4 flex flex-col gap-4 lg:grid lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start lg:gap-8">
        <div className="flex flex-col gap-4 lg:col-start-1 lg:row-start-1">
          <div className="lg:hidden">
            <PromoBox groups={groups} />
          </div>
          {groups.map((g) => (
            <KitchenCard key={g.vendorId} group={g} />
          ))}
        </div>
        <div className="hidden lg:sticky lg:top-20 lg:col-start-2 lg:row-start-1 lg:flex lg:flex-col lg:gap-6">
          <PromoBox groups={groups} />
          <HungryAside title="Add something else" excludeInBasket />
        </div>
      </div>
    </div>
  );
}
