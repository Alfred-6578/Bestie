"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Search } from "lucide-react";
import { SearchPanel } from "@/components/browse/SearchPanel";
import { addRecent, parseParams, toQuery } from "@/lib/browse";
import { useStoredState } from "@/lib/useStoredState";

/**
 * The top bar's search. On any page, Enter takes you to Browse with the words. On Browse itself it
 * is the page's search box: it shows the URL's words and narrows results as you type.
 */
export function TopSearch() {
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();
  const [local, setLocal] = useState("");
  const [open, setOpen] = useState(false);
  const [recentRaw, setRecentRaw] = useStoredState("bestie.recent");
  const onBrowse = pathname === "/browse";
  const params = parseParams(sp);
  const value = onBrowse ? params.q : local;
  // Other verticals keep their own URL keys (v, cat, sort); only q changes.
  const browseUrl = (q: string) => {
    if (sp.get("v") && sp.get("v") !== "eat") {
      const next = new URLSearchParams(sp.toString());
      if (q) next.set("q", q);
      else next.delete("q");
      return `/browse?${next.toString()}`;
    }
    return `/browse${toQuery({ ...params, q })}`;
  };

  return (
    <form
      role="search"
      onFocus={() => setOpen(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
      }}
      onSubmit={(e) => {
        e.preventDefault();
        const term = value.trim();
        if (term.length >= 2) setRecentRaw(addRecent(recentRaw, term));
        if (!onBrowse) {
          router.push(
            `/browse${toQuery({ ...parseParams(new URLSearchParams()), q: term })}`,
          );
          setLocal("");
        }
      }}
      className="relative ml-auto flex h-11 w-full max-w-xl items-center gap-2.5 rounded-control bg-white px-4 text-sm shadow-card focus-within:outline-2 focus-within:outline-primary-600"
    >
      <Search aria-hidden className="size-4.5 text-ink" />
      <label className="w-full">
        <span className="sr-only">Search meals and kitchens</span>
        <input
          type="search"
          autoComplete="off"
          enterKeyHint="search"
          value={value}
          onChange={(e) =>
            onBrowse
              ? router.replace(browseUrl(e.target.value), { scroll: false })
              : setLocal(e.target.value)
          }
          placeholder="Search jollof, amala, suya…"
          className="w-full bg-transparent text-ink placeholder:text-ink-muted focus:outline-none"
        />
      </label>
      {open && !value && (
        <SearchPanel
          onPick={(t) => {
            setOpen(false);
            setRecentRaw(addRecent(recentRaw, t));
            (document.activeElement as HTMLElement | null)?.blur();
            if (onBrowse) router.replace(browseUrl(t), { scroll: false });
            else
              router.push(
                `/browse${toQuery({ ...parseParams(new URLSearchParams()), q: t })}`,
              );
          }}
        />
      )}
    </form>
  );
}
