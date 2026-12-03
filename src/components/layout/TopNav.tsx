"use client";

import { ChevronDown, Search } from "lucide-react";
import { useArea } from "@/components/area/AreaProvider";
import { BasketButton } from "@/components/basket/BasketButton";
import { buttonClasses } from "@/components/ui/Button";
import Link from "next/link";

/**
 * Desktop top bar, next to the sidebar: delivery area, search, basket, Sign in.
 * Hidden below md (mobile uses the Home header + bottom tabs).
 * Search is a visual placeholder until Browse is built.
 */
export function TopNav() {
  const { area, openPicker } = useArea();

  return (
    <header className="sticky top-0 z-40 hidden bg-cream-100/90 backdrop-blur md:block">
      <div className="mx-auto flex h-[72px] max-w-7xl items-center gap-4 px-6">
        <button
          type="button"
          onClick={openPicker}
          aria-label={area ? `Delivering to ${area.name}. Change area` : "Choose your area"}
          className="min-w-0 shrink-0 rounded-control px-2 py-1 text-left focus-visible:outline-2 focus-visible:outline-primary-600"
        >
          <span className="block text-[11px] font-semibold text-ink-muted">Deliver to</span>
          <span className="flex max-w-56 items-center gap-1 text-sm font-extrabold text-ink">
            <span className="truncate">{area?.name ?? "Choose your area"}</span>
            <ChevronDown aria-hidden className="size-4 shrink-0" />
          </span>
        </button>

        <label className="ml-auto flex h-11 w-full max-w-xl items-center gap-2.5 rounded-control bg-white px-4 text-sm shadow-card focus-within:outline-2 focus-within:outline-primary-600">
          <Search aria-hidden className="size-4.5 text-ink" />
          <span className="sr-only">Search</span>
          <input
            type="search"
            placeholder="Search jollof, amala, suya…"
            className="w-full bg-transparent text-ink placeholder:text-ink-muted focus:outline-none"
          />
        </label>

        <BasketButton />

        {/* Signed-out state; becomes the account avatar (→ Profile) once auth exists. */}
        <Link href="/profile" className={`${buttonClasses()} h-11 shrink-0 px-5`}>
          Sign in
        </Link>
      </div>
    </header>
  );
}
