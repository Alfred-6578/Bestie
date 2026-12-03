"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Check, Copy } from "lucide-react";

/** MOCK promo code and terms until the business decides the real offer. */
const PROMO_CODE = "BESTIE500";
const PROMO_TERMS = "Min. order ₦1,500"; // "first meal" already implies new customers

/**
 * First-order offer inside the desktop sidebar (wide screens only; the icon rail is too narrow).
 * Spacing rhythm (16px padding): [title + terms] grouped tight (4px) → 12px → code →
 * 16px → centred food image → 16px → full-width button. The plate photo is cropped to a circle so it sits on the
 * card like a cut-out; swap in a background-free image when one exists.
 */
export function SidebarPromo() {
  const [copied, setCopied] = useState(false);

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(PROMO_CODE);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked (permissions/insecure context): the code is still visible to type.
    }
  }

  return (
    <section aria-label="First order offer" className="hidden rounded-card bg-accent-100 p-4 lg:block">
      <p className="text-[15px] leading-snug font-extrabold text-balance text-ink">₦500 off your first meal</p>
      <p className="mt-1 text-xs font-medium text-balance text-ink-muted">{PROMO_TERMS}</p>

      <div className="mt-3 flex items-center gap-2 text-xs font-medium text-accent-800">
        Use code
        <button
          type="button"
          onClick={copyCode}
          aria-label={copied ? `Code ${PROMO_CODE} copied` : `Copy code ${PROMO_CODE}`}
          className="inline-flex items-center gap-1.5 rounded-tag border border-dashed border-accent-500 bg-white/70 px-2 py-1 font-extrabold tracking-[0.04em] text-ink transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600 active:scale-[0.97]"
        >
          {PROMO_CODE}
          {copied ? (
            <Check aria-hidden className="size-3.5 text-success-700" strokeWidth={2.6} />
          ) : (
            <Copy aria-hidden className="size-3.5 text-accent-800" />
          )}
        </button>
        <span aria-live="polite" className="sr-only">
          {copied ? "Copied" : ""}
        </span>
      </div>

      {/* Meal-combo cut-out (Flow photo, background removed). */}
      {/* eslint-disable-next-line @next/next/no-img-element -- static cut-out */}
      <img
        src="/promo/combo.webp"
        alt=""
        aria-hidden
        width={480}
        height={445}
        loading="lazy"
        decoding="async"
        className="mx-auto mt-3 block w-full max-w-[150px]"
      />

      <Link
        href="/browse"
        className="mt-4 flex h-10 w-full items-center justify-center gap-1.5 rounded-button bg-accent-500 px-4 text-sm font-extrabold text-cream-100 transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600 active:scale-[0.98]"
      >
        Order now
        <ArrowRight aria-hidden className="size-4" />
      </Link>
    </section>
  );
}
