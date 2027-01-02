"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useMemo } from "react";
import { Search, X } from "lucide-react";
import { ListingCard } from "@/components/food/ListingCard";
import { EmptyPlate } from "@/components/illustrations/EmptyPlate";
import { VerticalTabs } from "@/components/browse/VerticalTabs";
import { Chip } from "@/components/ui/Chip";
import {
  getListings,
  listingTotal,
  type ListingVertical,
} from "@/lib/mock/listings";
import { VERTICALS } from "@/lib/verticals";

const SORTS = [
  { id: "popular", label: "Popular" },
  { id: "low", label: "Price: low to high" },
  { id: "rating", label: "Top rated" },
] as const;
type SortId = (typeof SORTS)[number]["id"];

/** Browse for Shop, Stay and Watch. State lives in the URL (v, q, cat, sort), like the food browse. */
export function ListingBrowse({ vertical }: { vertical: ListingVertical }) {
  const sp = useSearchParams();
  const router = useRouter();
  const config = VERTICALS[vertical];

  const q = sp.get("q") ?? "";
  const cat = sp.get("cat");
  const sortParam = sp.get("sort");
  const sort: SortId = SORTS.some((s) => s.id === sortParam)
    ? (sortParam as SortId)
    : "popular";

  const update = (patch: Record<string, string | null>) => {
    const next = new URLSearchParams(sp.toString());
    for (const [k, v] of Object.entries(patch)) {
      if (v) next.set(k, v);
      else next.delete(k);
    }
    router.replace(`/browse?${next.toString()}`, { scroll: false });
  };

  const results = useMemo(() => {
    const words = q.toLowerCase().split(/\s+/).filter(Boolean);
    const list = getListings(vertical).filter(
      (l) =>
        (!cat || l.category === cat) &&
        words.every((w) =>
          `${l.name} ${l.provider} ${l.area} ${l.category} ${l.tag ?? ""}`
            .toLowerCase()
            .includes(w),
        ),
    );
    return list.sort((a, b) =>
      sort === "low"
        ? listingTotal(a) - listingTotal(b)
        : sort === "rating"
          ? b.rating - a.rating
          : b.popularity - a.popularity,
    );
  }, [vertical, q, cat, sort]);

  return (
    <div className="mx-auto max-w-7xl pb-6 md:pb-10">
      <h1 className="sr-only">Browse {config.label}</h1>

      <VerticalTabs current={vertical} />

      <form role="search" onSubmit={(e) => e.preventDefault()} className="mt-3">
        <div className="flex h-12 items-center gap-2.5 rounded-control bg-white px-3.5 shadow-card focus-within:outline-2 focus-within:outline-primary-600">
          <Search aria-hidden className="size-5 shrink-0 text-ink" />
          <input
            type="text"
            inputMode="search"
            autoComplete="off"
            aria-label={`Search ${config.label}`}
            value={q}
            onChange={(e) => update({ q: e.target.value || null })}
            placeholder={`Search ${config.label.toLowerCase()}…`}
            className="h-full min-w-0 flex-1 bg-transparent text-[15px] text-ink placeholder:text-ink-muted focus:outline-none"
          />
          {q && (
            <button
              type="button"
              onClick={() => update({ q: null })}
              aria-label="Clear search"
              className="flex size-8 shrink-0 items-center justify-center rounded-full text-ink-muted hover:bg-cream-200"
            >
              <X aria-hidden className="size-4.5" />
            </button>
          )}
        </div>
      </form>

      <div
        role="group"
        aria-label="Category"
        className="-mx-4 mt-1 flex gap-2 overflow-x-auto px-4 py-1 [scrollbar-width:none] md:mx-0 md:px-0"
      >
        <Chip selected={!cat} onClick={() => update({ cat: null })}>
          All
        </Chip>
        {config.categories.map((c) => (
          <Chip
            key={c.id}
            selected={cat === c.id}
            onClick={() => update({ cat: cat === c.id ? null : c.id })}
          >
            {c.label}
          </Chip>
        ))}
      </div>

      <div className="mt-3 flex items-center justify-between gap-3">
        <p
          aria-live="polite"
          className="min-w-0 truncate text-[13px] font-semibold text-ink-muted"
        >
          {q ? <>Results for &ldquo;{q.trim()}&rdquo; · </> : null}
          {results.length} {results.length === 1 ? "result" : "results"}
        </p>
        <label className="flex shrink-0 items-center gap-1.5 text-[13px] font-bold text-ink-muted">
          Sort
          <select
            value={sort}
            onChange={(e) =>
              update({
                sort: e.target.value === "popular" ? null : e.target.value,
              })
            }
            className="h-9 rounded-control bg-white px-2 text-[13px] font-bold text-ink shadow-card focus-visible:outline-2 focus-visible:outline-primary-600"
          >
            {SORTS.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      {results.length === 0 ? (
        <div className="mt-3 flex flex-col items-center rounded-box bg-white px-6 py-10 text-center shadow-card">
          <EmptyPlate className="size-32" />
          <h2 className="mt-3 text-xl font-extrabold tracking-tight text-ink">
            Nothing found
          </h2>
          <p className="mt-1 max-w-sm text-[15px] text-balance text-ink-muted">
            Try a different word or pick another category.
          </p>
        </div>
      ) : (
        <div className="mt-3 grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4 lg:grid-cols-4">
          {results.map((l) => (
            <ListingCard key={l.id} listing={l} />
          ))}
        </div>
      )}
    </div>
  );
}
