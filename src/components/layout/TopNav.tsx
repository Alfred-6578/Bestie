"use client";

import { Suspense } from "react";
import { ChevronDown, UserRound } from "lucide-react";
import { useAuth } from "@/components/auth/AuthProvider";
import { TopSearch } from "./TopSearch";
import { useArea } from "@/components/area/AreaProvider";
import { BasketButton } from "@/components/basket/BasketButton";
import { buttonClasses } from "@/components/ui/Button";
import Link from "next/link";

/**
 * Desktop top bar, next to the sidebar: delivery area, search, basket, Sign in (or the profile button).
 * Hidden below md (mobile uses the Home header + bottom tabs).
 */
export function TopNav() {
  const { area, openPicker } = useArea();
  const { signedIn, openSignIn } = useAuth();

  return (
    <header className="sticky top-0 z-40 hidden bg-cream-100/90 backdrop-blur md:block">
      <div className="mx-auto flex h-[72px] max-w-7xl items-center gap-4 px-6">
        <button
          type="button"
          onClick={openPicker}
          aria-label={
            area
              ? `Delivering to ${area.name}. Change area`
              : "Choose your area"
          }
          className="min-w-0 shrink-0 rounded-control px-2 py-1 text-left focus-visible:outline-2 focus-visible:outline-primary-600"
        >
          <span className="block text-[11px] font-semibold text-ink-muted">
            Deliver to
          </span>
          <span className="flex max-w-56 items-center gap-1 text-sm font-extrabold text-ink">
            <span className="truncate">{area?.name ?? "Choose your area"}</span>
            <ChevronDown aria-hidden className="size-4 shrink-0" />
          </span>
        </button>

        <Suspense fallback={<div className="ml-auto h-11 w-full max-w-xl" />}>
          <TopSearch />
        </Suspense>

        <BasketButton />

        {signedIn ? (
          <Link
            href="/profile"
            aria-label="Your profile"
            className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary-900 text-white transition hover:bg-primary-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600"
          >
            <UserRound aria-hidden className="size-5" />
          </Link>
        ) : (
          <button
            type="button"
            onClick={() => openSignIn()}
            className={`${buttonClasses()} h-11 shrink-0 px-5`}
          >
            Sign in
          </button>
        )}
      </div>
    </header>
  );
}
