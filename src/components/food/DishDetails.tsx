"use client";

import { usePathname, useRouter } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  BadgeCheck,
  Check,
  MapPin,
  Clock,
  Minus,
  Plus,
  ShieldCheck,
  Star,
  Store,
} from "lucide-react";
import { useArea } from "@/components/area/AreaProvider";
import { useBasket } from "@/components/basket/BasketProvider";
import { useBudget } from "@/components/budget/BudgetProvider";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { BudgetMeter } from "@/components/ui/BudgetMeter";
import { Button } from "@/components/ui/Button";
import { TimeAgo } from "@/components/ui/TimeAgo";
import {
  formatClock,
  formatDistance,
  formatNaira,
  minutesUntil,
} from "@/lib/format";
import { getVendor } from "@/lib/mock/queries";
import {
  defaultSelection,
  extrasTotal,
  isComplete,
  optionsFor,
  selectionSummary,
  type OptionGroup,
  type Selection,
} from "@/lib/options";
import type { Dish } from "@/lib/types";
import { useNow } from "@/lib/useNow";
import { DishThumb } from "./DishThumb";

/**
 * Dish details: bottom sheet on phones, centred modal on md+ (one <dialog>, mounted once in the
 * customer layout). Any DishCard opens it through `useDishDetails().openDish(dish)`.
 * Extras (extra meat, a drink) are not here yet: the basket can't store options, and showing
 * selectable extras that never reach it would mislead. They arrive with the basket screen.
 */
type DishDetailsContextValue = {
  openDish: (dish: Dish) => void;
  showDish: (dish: Dish) => void;
};

const DishDetailsContext = createContext<DishDetailsContextValue>({
  openDish: () => {},
  showDish: () => {},
});

export const useDishDetails = () => useContext(DishDetailsContext);

export function DishDetailsProvider({ children }: { children: ReactNode }) {
  const [dish, setDish] = useState<Dish | null>(null);
  const [open, setOpen] = useState(false);
  const [version, setVersion] = useState(0);

  const router = useRouter();
  const pathname = usePathname();

  // Orders are per kitchen, so a dish opened anywhere but its own kitchen page takes you there first
  // (the kitchen page opens the sheet from ?dish=). On the kitchen's own page it opens in place.
  const openDish = useCallback(
    (d: Dish) => {
      if (pathname === `/vendors/${d.vendorId}`) {
        setDish(d);
        setVersion((v) => v + 1);
        setOpen(true);
      } else {
        router.push(`/vendors/${d.vendorId}?dish=${d.id}`);
      }
    },
    [pathname, router],
  );
  const showDish = useCallback((d: Dish) => {
    setDish(d);
    setVersion((v) => v + 1);
    setOpen(true);
  }, []);
  const value = useMemo(() => ({ openDish, showDish }), [openDish, showDish]);

  return (
    <DishDetailsContext.Provider value={value}>
      {children}
      <DishSheet
        dish={dish}
        version={version}
        open={open}
        onClose={() => setOpen(false)}
      />
    </DishDetailsContext.Provider>
  );
}

function DishSheet({
  dish,
  version,
  open,
  onClose,
}: {
  dish: Dish | null;
  version: number;
  open: boolean;
  onClose: () => void;
}) {
  const { area } = useArea();
  const { add } = useBasket();
  const { budget } = useBudget();
  const now = useNow();

  const vendor = dish ? getVendor(dish.vendorId, area?.id) : undefined;
  const opts = useMemo(
    () => (dish ? optionsFor(dish) : { groups: [], removables: [] }),
    [dish],
  );

  // Choices and quantity start fresh every time a sheet opens (set during render, not in an effect).
  const [sel, setSel] = useState<Selection>({
    picks: {},
    removed: [],
    note: "",
  });
  const [qty, setQty] = useState(1);
  const [seen, setSeen] = useState(-1);
  if (dish && version !== seen) {
    setSeen(version);
    setSel(defaultSelection(opts));
    setQty(1);
  }

  // Keep the sheet's shell mounted so <dialog> can open/close; render content once a dish is chosen.
  if (!dish)
    return (
      <BottomSheet open={false} onClose={onClose} title="Dish details" media>
        {null}
      </BottomSheet>
    );

  const closed = !dish.vendorOpen;
  const soldOut = !dish.available && !closed;
  const unavailable = soldOut || closed;
  const pickupOnly = dish.deliveryFee === undefined;
  const extra = extrasTotal(opts, sel);
  const unit = dish.price + extra;
  const lineTotal = unit * qty;
  const complete = isComplete(opts, sel);
  const where =
    dish.distanceKm !== undefined
      ? formatDistance(dish.distanceKm)
      : dish.areaName;
  const minsLeft =
    vendor && !closed && now !== null
      ? minutesUntil(vendor.closesAt, now)
      : null;
  const closingSoon = minsLeft !== null && minsLeft > 0 && minsLeft <= 60;

  const pick = (g: OptionGroup, id: string) =>
    setSel((s) => {
      const cur = s.picks[g.id] ?? [];
      let next: string[];
      if (g.kind === "single")
        next = cur[0] === id ? (g.required ? cur : []) : [id];
      else if (cur.includes(id)) next = cur.filter((x) => x !== id);
      else
        next =
          g.max && cur.length >= g.max ? [...cur.slice(1), id] : [...cur, id];
      return { ...s, picks: { ...s.picks, [g.id]: next } };
    });
  const toggleRemoved = (r: string) =>
    setSel((s) => ({
      ...s,
      removed: s.removed.includes(r)
        ? s.removed.filter((x) => x !== r)
        : [...s.removed, r],
    }));

  const footer = (
    <div className="flex gap-3">
      <div
        role="group"
        aria-label="Quantity"
        className="flex h-13 shrink-0 items-center rounded-button bg-cream-200 text-ink"
      >
        <button
          type="button"
          onClick={() => setQty((q) => Math.max(1, q - 1))}
          disabled={qty <= 1 || unavailable}
          aria-label="One less"
          className="flex h-full w-12 items-center justify-center rounded-l-button transition focus-visible:outline-2 focus-visible:outline-primary-600 active:scale-90 disabled:opacity-40"
        >
          <Minus aria-hidden className="size-5" strokeWidth={2.6} />
        </button>
        <span
          aria-live="polite"
          className="min-w-7 text-center text-base font-extrabold tabular-nums"
        >
          {qty}
        </span>
        <button
          type="button"
          onClick={() => setQty((q) => Math.min(10, q + 1))}
          disabled={qty >= 10 || unavailable}
          aria-label="One more"
          className="flex h-full w-12 items-center justify-center rounded-r-button transition focus-visible:outline-2 focus-visible:outline-primary-600 active:scale-90 disabled:opacity-40"
        >
          <Plus aria-hidden className="size-5" strokeWidth={2.6} />
        </button>
      </div>
      <Button
        fullWidth
        size="lg"
        disabled={unavailable || !complete}
        onClick={() => {
          add(dish, { qty, extra, summary: selectionSummary(opts, sel) });
          onClose();
        }}
      >
        {soldOut
          ? "Sold out today"
          : closed
            ? "Closed right now"
            : `Add · ${formatNaira(lineTotal)}`}
      </Button>
    </div>
  );

  const groupTitle = "text-[15px] font-extrabold text-ink";
  const hint = "text-xs font-semibold text-ink-muted";

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title={dish.name}
      media
      footer={footer}
    >
      <div className="relative aspect-[5/4] overflow-hidden bg-cream-200 sm:aspect-[16/10]">
        <DishThumb
          imageUrl={dish.imageUrl}
          category={dish.category}
          fill
          dimmed={soldOut}
          className=""
        />
        {unavailable && (
          <span className="absolute bottom-3 left-3 rounded-md bg-white px-2.5 py-1 text-xs font-extrabold text-ink">
            {soldOut ? "Sold out today" : "Closed right now"}
          </span>
        )}
      </div>

      <div className="flex flex-col gap-6 px-5 pt-5 pb-6">
        {/* Title block */}
        <div>
          <p className="flex min-w-0 items-center gap-1.5 text-[13px] font-bold text-ink-muted">
            <span className="truncate">{dish.vendorName}</span>
            {vendor?.verified && (
              <>
                <BadgeCheck
                  aria-hidden
                  className="size-4 shrink-0 fill-primary-600 text-white"
                />
                <span className="sr-only">(verified)</span>
              </>
            )}
            <span aria-hidden>·</span>
            <Star
              aria-hidden
              className="size-3.5 shrink-0 fill-accent-500 text-accent-500"
            />
            <span className="text-ink">
              {dish.rating.toFixed(1)}
              <span className="sr-only"> stars</span>
            </span>
            <span className="font-medium">({dish.ratingCount})</span>
          </p>
          <h2 className="font-display mt-1.5 text-[26px] leading-[1.1] font-extrabold tracking-[-0.02em] text-ink">
            {dish.name}
          </h2>
          <p className="font-display mt-2 text-[28px] leading-none font-extrabold tracking-[-0.01em] text-ink tabular-nums">
            {formatNaira(unit)}
            {extra > 0 && (
              <span className="ml-2 text-sm font-semibold tracking-normal text-ink-muted">
                with your choices
              </span>
            )}
          </p>
        </div>

        {/* At a glance */}
        <dl className="grid grid-cols-3 divide-x divide-ink/10 rounded-card bg-cream-100 py-3 text-center">
          <div className="px-2">
            <dt className="flex items-center justify-center gap-1 text-[11px] font-extrabold tracking-[0.04em] text-ink-muted uppercase">
              <Clock aria-hidden className="size-3.5" />
              {pickupOnly ? "Pickup" : "Delivery"}
            </dt>
            <dd className="mt-1 text-sm font-extrabold text-ink">
              {pickupOnly
                ? "From the kitchen"
                : dish.etaMinutes
                  ? `~${dish.etaMinutes} min`
                  : "Varies"}
            </dd>
          </div>
          <div className="px-2">
            <dt className="flex items-center justify-center gap-1 text-[11px] font-extrabold tracking-[0.04em] text-ink-muted uppercase">
              <MapPin aria-hidden className="size-3.5" />
              Where
            </dt>
            <dd className="mt-1 text-sm leading-tight font-extrabold text-ink">
              {where}
            </dd>
          </div>
          <div className="px-2">
            <dt className="flex items-center justify-center gap-1 text-[11px] font-extrabold tracking-[0.04em] text-ink-muted uppercase">
              <Store aria-hidden className="size-3.5" />
              Kitchen
            </dt>
            <dd
              className={`mt-1 text-sm font-extrabold ${closed || closingSoon ? "text-warning-700" : "text-ink"}`}
            >
              {!vendor
                ? ""
                : closed
                  ? `Opens ${formatClock(vendor.opensAt)}`
                  : closingSoon
                    ? `Closes in ${minsLeft} min`
                    : `Open till ${formatClock(vendor.closesAt)}`}
            </dd>
          </div>
        </dl>

        {/* Options */}
        {!unavailable &&
          opts.groups.map((g) => (
            <fieldset key={g.id} className="min-w-0">
              <legend className="flex w-full items-baseline justify-between gap-2">
                <span className={groupTitle}>{g.title}</span>
                <span className={hint}>
                  {g.required
                    ? "Required"
                    : g.kind === "multi" && g.max
                      ? `Up to ${g.max}`
                      : "Optional"}
                </span>
              </legend>
              <ul className="mt-2 divide-y divide-ink/10 overflow-hidden rounded-card border border-ink/10">
                {g.choices.map((ch) => {
                  const on = (sel.picks[g.id] ?? []).includes(ch.id);
                  return (
                    <li key={ch.id}>
                      <label className="relative flex min-h-12 cursor-pointer items-center gap-3 px-3.5 py-2.5 has-[:focus-visible]:outline-2 has-[:focus-visible]:-outline-offset-2 has-[:focus-visible]:outline-primary-600">
                        <input
                          type={g.kind === "single" ? "radio" : "checkbox"}
                          name={`${version}-${g.id}`}
                          checked={on}
                          onChange={() => pick(g, ch.id)}
                          onClick={() =>
                            g.kind === "single" &&
                            on &&
                            !g.required &&
                            pick(g, ch.id)
                          }
                          className="absolute inset-0 size-full cursor-pointer opacity-0"
                        />
                        <span
                          aria-hidden
                          className={`flex size-5 shrink-0 items-center justify-center border-2 ${g.kind === "single" ? "rounded-full" : "rounded-md"} ${
                            on
                              ? "border-bz-deep bg-bz-deep text-white"
                              : "border-ink/30 bg-white"
                          }`}
                        >
                          {on &&
                            (g.kind === "single" ? (
                              <span className="size-2 rounded-full bg-white" />
                            ) : (
                              <Check className="size-3.5" strokeWidth={3.5} />
                            ))}
                        </span>
                        <span className="min-w-0 flex-1 text-[15px] font-semibold text-ink">
                          {ch.label}
                        </span>
                        <span className="shrink-0 text-sm font-bold text-ink-muted tabular-nums">
                          {ch.price > 0
                            ? `+${formatNaira(ch.price)}`
                            : "Included"}
                        </span>
                      </label>
                    </li>
                  );
                })}
              </ul>
            </fieldset>
          ))}

        {!unavailable && opts.removables.length > 0 && (
          <fieldset className="min-w-0">
            <legend className="flex w-full items-baseline justify-between gap-2">
              <span className={groupTitle}>Leave out</span>
              <span className={hint}>Free</span>
            </legend>
            <ul className="mt-2 divide-y divide-ink/10 overflow-hidden rounded-card border border-ink/10">
              {opts.removables.map((r) => {
                const on = sel.removed.includes(r);
                return (
                  <li key={r}>
                    <label className="relative flex min-h-12 cursor-pointer items-center gap-3 px-3.5 py-2.5 has-[:focus-visible]:outline-2 has-[:focus-visible]:-outline-offset-2 has-[:focus-visible]:outline-primary-600">
                      <input
                        type="checkbox"
                        checked={on}
                        onChange={() => toggleRemoved(r)}
                        className="absolute inset-0 size-full cursor-pointer opacity-0"
                      />
                      <span
                        aria-hidden
                        className={`flex size-5 shrink-0 items-center justify-center rounded-md border-2 ${on ? "border-bz-deep bg-bz-deep text-white" : "border-ink/30 bg-white"}`}
                      >
                        {on && <Check className="size-3.5" strokeWidth={3.5} />}
                      </span>
                      <span className="min-w-0 flex-1 text-[15px] font-semibold text-ink">
                        No {r.toLowerCase()}
                      </span>
                    </label>
                  </li>
                );
              })}
            </ul>
          </fieldset>
        )}

        {!unavailable && (
          <div>
            <label htmlFor={`note-${version}`} className={groupTitle}>
              Note for the kitchen <span className={hint}>Optional</span>
            </label>
            <textarea
              id={`note-${version}`}
              value={sel.note}
              onChange={(e) =>
                setSel((s) => ({ ...s, note: e.target.value.slice(0, 120) }))
              }
              rows={2}
              placeholder="e.g. Less oil, please"
              className="mt-2 w-full resize-none rounded-card border border-ink/10 bg-white px-3.5 py-2.5 text-[15px] text-ink placeholder:text-ink-muted focus:outline-2 focus:-outline-offset-1 focus:outline-primary-600"
            />
          </div>
        )}

        {/* Budget */}
        <section aria-label="Budget">
          <div className="rounded-card bg-accent-100 p-3">
            {budget !== null ? (
              <BudgetMeter spent={lineTotal} budget={budget} />
            ) : (
              <p className="text-[13px] font-medium text-ink">
                Set a budget on Home and this shows what&apos;s left.
              </p>
            )}
          </div>
          <p className="mt-2 text-xs font-medium text-ink-muted">
            {pickupOnly
              ? "This kitchen is pickup only."
              : "Delivery is charged once per kitchen order, in your basket."}
          </p>
        </section>

        <p className="flex items-start gap-2 text-xs font-medium text-ink-muted">
          <ShieldCheck aria-hidden className="mt-px size-4 shrink-0" />
          <span>
            {soldOut ? (
              "Sold out today. Check back tomorrow."
            ) : closed ? (
              "Price from when the kitchen was last open."
            ) : (
              <>
                Price confirmed by the kitchen <TimeAgo iso={dish.updatedAt} />
              </>
            )}
          </span>
        </p>
      </div>
    </BottomSheet>
  );
}
