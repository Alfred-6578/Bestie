"use client";

import { Clock, TrendingUp } from "lucide-react";
import { POPULAR_SEARCHES, readRecent } from "@/lib/browse";
import { useStoredState } from "@/lib/useStoredState";

/**
 * Dropdown under a search box, shown while the box is focused and empty: recent searches first
 * (with Clear), then popular ones. Plain rows, no pills, so it only takes space when you ask for it.
 */
export function SearchPanel({ onPick }: { onPick: (term: string) => void }) {
  const [raw, setRaw] = useStoredState("bestie.recent");
  const recent = readRecent(raw).slice(0, 5);
  const popular = POPULAR_SEARCHES.filter(
    (s) => !recent.some((r) => r.toLowerCase() === s.toLowerCase()),
  ).slice(0, 5);
  const row =
    "flex h-11 w-full items-center gap-3 rounded-control px-3 text-left text-[15px] font-semibold text-ink hover:bg-cream-100 focus-visible:outline-2 focus-visible:outline-primary-600";

  return (
    <div className="absolute inset-x-0 top-full z-40 mt-2 max-h-[60vh] overflow-y-auto rounded-box bg-white p-2 shadow-float">
      {recent.length > 0 && (
        <section aria-label="Recent searches">
          <div className="flex items-center justify-between px-3 pt-1.5 pb-1">
            <h3 className="text-xs font-extrabold tracking-[0.04em] text-ink-muted uppercase">
              Recent
            </h3>
            <button
              type="button"
              onClick={() => setRaw("[]")}
              className="text-[13px] font-bold text-primary-700 hover:underline focus-visible:outline-2 focus-visible:outline-primary-600"
            >
              Clear
            </button>
          </div>
          {recent.map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => onPick(r)}
              className={row}
            >
              <Clock aria-hidden className="size-4.5 shrink-0 text-ink-muted" />
              <span className="truncate">{r}</span>
            </button>
          ))}
        </section>
      )}
      {popular.length > 0 && (
        <section
          aria-label="Popular searches"
          className={
            recent.length > 0 ? "mt-1 border-t border-ink/10 pt-1" : ""
          }
        >
          <h3 className="px-3 pt-1.5 pb-1 text-xs font-extrabold tracking-[0.04em] text-ink-muted uppercase">
            Popular
          </h3>
          {popular.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => onPick(s)}
              className={row}
            >
              <TrendingUp
                aria-hidden
                className="size-4.5 shrink-0 text-ink-muted"
              />
              <span className="truncate">{s}</span>
            </button>
          ))}
        </section>
      )}
    </div>
  );
}
