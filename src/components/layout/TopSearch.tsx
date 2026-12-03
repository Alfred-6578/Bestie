"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Search } from "lucide-react";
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
  const [recentRaw, setRecentRaw] = useStoredState("bestie.recent");
  const onBrowse = pathname === "/browse";
  const params = parseParams(sp);
  const value = onBrowse ? params.q : local;

  return (
    <form
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        const term = value.trim();
        if (term.length >= 2) setRecentRaw(addRecent(recentRaw, term));
        if (!onBrowse) {
          router.push(`/browse${toQuery({ ...parseParams(new URLSearchParams()), q: term })}`);
          setLocal("");
        }
      }}
      className="ml-auto flex h-11 w-full max-w-xl items-center gap-2.5 rounded-control bg-white px-4 text-sm shadow-card focus-within:outline-2 focus-within:outline-primary-600"
    >
      <Search aria-hidden className="size-4.5 text-ink" />
      <label className="w-full">
        <span className="sr-only">Search meals and kitchens</span>
        <input
          type="search"
          autoComplete="off"
          enterKeyHint="search"
          value={value}
          onChange={(e) => (onBrowse ? router.replace(`/browse${toQuery({ ...params, q: e.target.value })}`, { scroll: false }) : setLocal(e.target.value))}
          placeholder="Search jollof, amala, suya…"
          className="w-full bg-transparent text-ink placeholder:text-ink-muted focus:outline-none"
        />
      </label>
    </form>
  );
}
