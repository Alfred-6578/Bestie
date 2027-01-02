"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { SearchPanel } from "@/components/browse/SearchPanel";
import { VerticalTabs } from "@/components/browse/VerticalTabs";
import { ListingBrowse } from "@/components/browse/ListingBrowse";
import { isVertical } from "@/lib/verticals";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { useArea } from "@/components/area/AreaProvider";
import { useBudget } from "@/components/budget/BudgetProvider";
import { DishCard } from "@/components/food/DishCard";
import { VendorCard } from "@/components/food/VendorCard";
import { EmptyPlate } from "@/components/illustrations/EmptyPlate";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { Button, buttonClasses } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import {
  MAX_OPTIONS,
  SORTS,
  addRecent,
  filterCount,
  parseParams,
  searchDishes,
  searchVendors,
  toQuery,
  type BrowseParams,
} from "@/lib/browse";
import { formatNaira, formatNairaShort, meals } from "@/lib/format";
import {
  MOCK_EPOCH,
  CATEGORIES,
  getArea,
  getDishes,
  getVendors,
} from "@/lib/mock/queries";
import { dishTotal } from "@/lib/pricing";
import { useNow } from "@/lib/useNow";
import { useStoredState } from "@/lib/useStoredState";

/** Browse state lives in the URL: this reads it and returns a way to change part of it. */
export function useBrowseParams() {
  const sp = useSearchParams();
  const router = useRouter();
  const params = useMemo(() => parseParams(sp), [sp]);
  const update = (patch: Partial<BrowseParams>) =>
    router.replace(`/browse${toQuery({ ...params, ...patch })}`, {
      scroll: false,
    });
  return { params, update };
}

function SearchBox({
  value,
  onChange,
  onSubmit,
  onPick,
}: {
  value: string;
  onChange: (v: string) => void;
  onSubmit: () => void;
  onPick: (term: string) => void;
}) {
  const [open, setOpen] = useState(false);
  return (
    <form
      role="search"
      onFocus={() => setOpen(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
      }}
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit();
        (document.activeElement as HTMLElement | null)?.blur();
      }}
      className="relative flex h-12 min-w-0 flex-1 items-center gap-2.5 rounded-control bg-white px-3.5 shadow-card focus-within:outline-2 focus-within:outline-primary-600"
    >
      <Search aria-hidden className="size-5 shrink-0 text-ink" />
      <label className="min-w-0 flex-1">
        <span className="sr-only">Search meals and kitchens</span>
        <input
          type="text"
          inputMode="search"
          enterKeyHint="search"
          autoComplete="off"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Search jollof, amala, suya…"
          className="h-full w-full bg-transparent text-[15px] text-ink placeholder:text-ink-muted focus:outline-none"
        />
      </label>
      {value && (
        <button
          type="button"
          onClick={() => onChange("")}
          aria-label="Clear search"
          className="flex size-8 shrink-0 items-center justify-center rounded-full text-ink-muted hover:bg-cream-200 focus-visible:outline-2 focus-visible:outline-primary-600"
        >
          <X aria-hidden className="size-4.5" />
        </button>
      )}
      {open && !value && (
        <SearchPanel
          onPick={(t) => {
            setOpen(false);
            onPick(t);
            (document.activeElement as HTMLElement | null)?.blur();
          }}
        />
      )}
    </form>
  );
}

function FilterSheet({
  open,
  onClose,
  params,
  update,
  resultCount,
}: {
  open: boolean;
  onClose: () => void;
  params: BrowseParams;
  update: (patch: Partial<BrowseParams>) => void;
  resultCount: number;
}) {
  const { area, openPicker } = useArea();
  const heading =
    "mb-2 text-xs font-extrabold tracking-[0.04em] text-ink-muted uppercase";
  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title="Filters"
      footer={
        <div className="flex gap-2">
          <Button
            variant="secondary"
            size="lg"
            onClick={() =>
              update({
                max: null,
                budget: null,
                open: false,
                area: null,
                sort: "popular",
              })
            }
            disabled={filterCount(params) === 0}
          >
            Clear
          </Button>
          <Button size="lg" fullWidth onClick={onClose}>
            Show {resultCount}{" "}
            {params.tab === "meals"
              ? resultCount === 1
                ? "meal"
                : "meals"
              : resultCount === 1
                ? "kitchen"
                : "kitchens"}
          </Button>
        </div>
      }
    >
      <div className="flex flex-col gap-5">
        <section aria-label="Sort by">
          <h3 className={heading}>Sort by</h3>
          <div className="flex flex-wrap gap-2">
            {SORTS.map((s) => (
              <Chip
                key={s.id}
                selected={params.sort === s.id}
                disabled={s.id === "nearest" && !area}
                onClick={() => update({ sort: s.id })}
                className="disabled:opacity-40"
              >
                {s.label}
              </Chip>
            ))}
          </div>
          {!area && (
            <p className="mt-2 text-[13px] text-ink-muted">
              <button
                type="button"
                onClick={openPicker}
                className="font-extrabold text-primary-700 underline-offset-2 hover:underline"
              >
                Choose your area
              </button>{" "}
              to sort by distance.
            </p>
          )}
        </section>

        <section aria-label="Highest price">
          <h3 className={heading}>Highest price (food only)</h3>
          <div className="flex flex-wrap gap-2">
            <Chip selected={!params.max} onClick={() => update({ max: null })}>
              Any
            </Chip>
            {MAX_OPTIONS.map((m) => (
              <Chip
                key={m}
                selected={params.max === m}
                onClick={() => update({ max: m })}
              >
                {formatNairaShort(m)}
              </Chip>
            ))}
          </div>
        </section>

        <section aria-label="Availability">
          <h3 className={heading}>Availability</h3>
          <Chip
            selected={params.open}
            onClick={() => update({ open: !params.open })}
          >
            Open now
          </Chip>
        </section>
      </div>
    </BottomSheet>
  );
}

/** Browse and search: meals or kitchens, narrowed by words, category and a few filters. All state is in the URL. */
export function BrowseScreen() {
  const v = useSearchParams().get("v");
  return isVertical(v) && v !== "eat" ? (
    <ListingBrowse vertical={v} />
  ) : (
    <FoodBrowse />
  );
}

function FoodBrowse() {
  const { area } = useArea();
  const { budget: myBudget } = useBudget();
  const { params, update } = useBrowseParams();
  const sp = useSearchParams();
  const now = useNow() ?? MOCK_EPOCH;
  const [recentRaw, setRecentRaw] = useStoredState("bestie.recent");
  const [sheet, setSheet] = useState(() => sp.get("filters") === "1");

  // The search box keeps its own text so typing never fights the URL; it follows the URL when that changes elsewhere (top bar, back button).
  const [text, setText] = useState(params.q);
  const [seenQ, setSeenQ] = useState(params.q);
  if (params.q !== seenQ) {
    setSeenQ(params.q);
    if (params.q !== text) setText(params.q);
  }
  const type = (v: string) => {
    setText(v);
    setSeenQ(v);
    update({ q: v });
  };
  const remember = () =>
    text.trim().length >= 2 && setRecentRaw(addRecent(recentRaw, text));

  const dishes = useMemo(() => getDishes(area?.id, now), [area?.id, now]);
  const vendors = useMemo(() => getVendors(area?.id), [area?.id]);
  const dishResults = useMemo(
    () => searchDishes(dishes, params),
    [dishes, params],
  );
  const vendorResults = useMemo(
    () => searchVendors(vendors, dishes, params),
    [vendors, dishes, params],
  );
  const results = params.tab === "meals" ? dishResults : vendorResults;

  const fitCount = (vendorId: string) =>
    myBudget === null
      ? 0
      : dishes.filter(
          (d) =>
            d.vendorId === vendorId &&
            d.available &&
            d.category !== "drinks" &&
            dishTotal(d) <= myBudget,
        ).length;

  const active: { key: string; label: string; clear: Partial<BrowseParams> }[] =
    [];
  if (params.budget)
    active.push({
      key: "budget",
      label: `Fits ${formatNaira(params.budget)} with delivery`,
      clear: { budget: null },
    });
  if (params.max)
    active.push({
      key: "max",
      label: `Under ${formatNaira(params.max)}`,
      clear: { max: null },
    });
  if (params.open)
    active.push({ key: "open", label: "Open now", clear: { open: false } });
  if (params.area)
    active.push({
      key: "area",
      label: `In ${getArea(params.area)?.name}`,
      clear: { area: null },
    });
  if (params.sort !== "popular")
    active.push({
      key: "sort",
      label: `Sorted: ${SORTS.find((s) => s.id === params.sort)?.label}`,
      clear: { sort: "popular" },
    });
  const anyFilter = active.length > 0 || params.cat !== null || params.q !== "";
  const clearAll = () => {
    setText("");
    setSeenQ("");
    update({
      q: "",
      cat: null,
      max: null,
      budget: null,
      open: false,
      area: null,
      sort: "popular",
    });
  };

  const tabBtn = (id: BrowseParams["tab"], label: string, n: number) => (
    <button
      key={id}
      type="button"
      aria-pressed={params.tab === id}
      onClick={() => update({ tab: id })}
      className={`h-9 flex-1 rounded-button px-3 text-[13px] font-bold transition-colors focus-visible:outline-2 focus-visible:outline-primary-600 md:flex-none md:px-5 ${
        params.tab === id
          ? "bg-white text-ink shadow-card"
          : "text-ink-muted hover:text-ink"
      }`}
    >
      {label} <span className="tabular-nums">· {n}</span>
    </button>
  );

  return (
    <div className="mx-auto max-w-7xl pb-6 md:pb-10">
      <h1 className="sr-only">Browse</h1>
      <VerticalTabs current="eat" />

      {/* Phones: search box here (desktop uses the top bar's search) */}
      <div className="sticky top-0 z-30 -mx-4 flex items-center gap-2.5 bg-cream-100 px-4 pt-[calc(0.75rem+env(safe-area-inset-top))] pb-3 md:hidden">
        <SearchBox
          value={text}
          onChange={type}
          onSubmit={remember}
          onPick={(t) => {
            type(t);
            setRecentRaw(addRecent(recentRaw, t));
          }}
        />
        <button
          type="button"
          onClick={() => setSheet(true)}
          aria-label={
            filterCount(params)
              ? `Filters, ${filterCount(params)} on`
              : "Filters"
          }
          className="relative flex size-12 shrink-0 items-center justify-center rounded-control bg-white text-ink shadow-card focus-visible:outline-2 focus-visible:outline-primary-600"
        >
          <SlidersHorizontal aria-hidden className="size-5" />
          {filterCount(params) > 0 && (
            <span
              aria-hidden
              className="absolute -top-1 -right-1 flex size-[18px] items-center justify-center rounded-full bg-accent-500 text-[11px] font-extrabold text-ink"
            >
              {filterCount(params)}
            </span>
          )}
        </button>
      </div>

      {/* Categories */}
      <div
        role="group"
        aria-label="Category"
        className="relative -mx-4 mt-3 flex gap-2 overflow-x-auto px-4 py-1 [scrollbar-width:none] md:mx-0 md:px-0"
      >
        <Chip
          selected={params.cat === null}
          onClick={() => update({ cat: null })}
        >
          All
        </Chip>
        {CATEGORIES.map((c) => (
          <Chip
            key={c.id}
            selected={params.cat === c.id}
            onClick={() => update({ cat: params.cat === c.id ? null : c.id })}
          >
            {c.label}
          </Chip>
        ))}
      </div>

      {/* Meals | Kitchens, filters, results count */}
      <div className="mt-3 flex items-center gap-3">
        <div
          role="group"
          aria-label="Show"
          className="flex min-w-0 flex-1 rounded-button bg-cream-200 p-0.5 md:flex-none"
        >
          {tabBtn("meals", "Meals", dishResults.length)}
          {tabBtn("kitchens", "Kitchens", vendorResults.length)}
        </div>
        <button
          type="button"
          onClick={() => setSheet(true)}
          className="ml-auto hidden h-9 items-center gap-2 rounded-button bg-white px-4 text-[13px] font-bold text-ink shadow-card hover:shadow-float focus-visible:outline-2 focus-visible:outline-primary-600 md:inline-flex"
        >
          <SlidersHorizontal aria-hidden className="size-4" />
          Filters
          {filterCount(params) > 0 && (
            <span className="rounded-full bg-accent-500 px-1.5 text-xs font-extrabold tabular-nums">
              {filterCount(params)}
            </span>
          )}
        </button>
      </div>

      {active.length > 0 && (
        <ul aria-label="Active filters" className="mt-3 flex flex-wrap gap-2">
          {active.map((a) => (
            <li key={a.key}>
              <button
                type="button"
                onClick={() => update(a.clear)}
                aria-label={`Remove filter: ${a.label}`}
                className="inline-flex h-8 items-center gap-1.5 rounded-button bg-ink pr-2 pl-3 text-[13px] font-bold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600"
              >
                {a.label}
                <X aria-hidden className="size-3.5" />
              </button>
            </li>
          ))}
        </ul>
      )}

      <p
        aria-live="polite"
        className="mt-3 text-[13px] font-semibold text-ink-muted"
      >
        {params.q ? <>Results for &ldquo;{params.q.trim()}&rdquo; · </> : null}
        {params.tab === "meals"
          ? meals(dishResults.length)
          : `${vendorResults.length} ${vendorResults.length === 1 ? "kitchen" : "kitchens"}`}
        {!area && params.sort === "popular" && results.length > 0
          ? " in Enugu"
          : ""}
      </p>

      {results.length === 0 ? (
        <div className="mt-3 flex flex-col items-center rounded-box bg-white px-6 py-10 text-center shadow-card">
          <EmptyPlate className="size-32" />
          <h2 className="mt-3 text-xl font-extrabold tracking-tight text-ink">
            Nothing found
          </h2>
          <p className="mt-1 max-w-sm text-[15px] text-balance text-ink-muted">
            {anyFilter
              ? "Try a different word or take off a filter."
              : "There are no meals to show right now."}{" "}
            Or ask Bestyy, who can work from your budget.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            {anyFilter && (
              <Button variant="secondary" size="lg" onClick={clearAll}>
                Clear everything
              </Button>
            )}
            <Link href="/chat" className={buttonClasses({ size: "lg" })}>
              Ask Bestyy
            </Link>
          </div>
        </div>
      ) : params.tab === "meals" ? (
        <div className="mt-3 grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4 lg:grid-cols-4">
          {dishResults.map((d) => (
            <DishCard key={d.id} dish={d} budget={myBudget ?? undefined} />
          ))}
        </div>
      ) : (
        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 md:gap-4 lg:grid-cols-3">
          {vendorResults.map((v) => (
            <VendorCard
              key={v.id}
              vendor={v}
              budgetFit={
                myBudget !== null
                  ? { budget: myBudget, count: fitCount(v.id) }
                  : undefined
              }
            />
          ))}
        </div>
      )}

      <FilterSheet
        open={sheet}
        onClose={() => setSheet(false)}
        params={params}
        update={update}
        resultCount={results.length}
      />
    </div>
  );
}
