"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Check, Copy } from "lucide-react";
import { PROMO_CODE, PROMO_TERMS } from "@/lib/promo";

/**
 * First-order offer drawn as a coupon: a white body with the offer on the left and a deep-green stub on the right with
 * the code (tap to copy), split by a dashed vertical perforation with a notch punched at the top and bottom. Phones and
 * tablets; desktop shows the offer in the sidebar. The notches are the page colour, so they read as holes.
 * Amount and code are MOCK until the business sets the real offer.
 */
export function PromoBanner({ className = "" }: { className?: string }) {
  const [copied, setCopied] = useState(false);

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(PROMO_CODE);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked: the code is still visible to type.
    }
  }

  return (
    <section
      aria-label="First order offer"
      className={`flex overflow-hidden rounded-2xl shadow-card ${className}`}
    >
      {/* Body */}
      <div className="relative flex min-w-0 flex-1 items-center gap-3 bg-white py-4 pr-3 pl-4 md:px-8 md:py-6">
        <div className="min-w-0">
          <p className="inline-block rounded-md bg-bz-aqua px-2 py-0.5 text-[11px] font-extrabold tracking-wider text-bz-ink uppercase">
            First order
          </p>
          <p className="font-display mt-1.5 text-[44px] leading-none font-extrabold tracking-[-0.03em] text-ink md:text-6xl">
            ₦500
            <span className="ml-1.5 text-2xl tracking-[-0.02em] md:text-4xl">
              off
            </span>
          </p>
          <p className="mt-1 text-[15px] leading-tight font-bold text-ink">
            your first meal
          </p>
          <p className="mt-0.5 text-xs font-medium text-ink-muted">
            {PROMO_TERMS}
          </p>
          <Link
            href="/browse"
            className="mt-3 inline-flex h-10 items-center gap-2 rounded-button bg-bz-deep px-4 text-sm font-extrabold text-white transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600 active:scale-[0.98]"
          >
            Order now
            <ArrowRight aria-hidden className="size-4" />
          </Link>
        </div>
        {/* The meal cut-out: tablets only, phones are too narrow for it. */}
        {/* eslint-disable-next-line @next/next/no-img-element -- static cut-out */}
        <img
          src="/promo/combo.webp"
          alt=""
          aria-hidden
          width={480}
          height={445}
          loading="lazy"
          decoding="async"
          className="ml-auto hidden w-[200px] shrink-0 object-contain sm:block"
        />
      </div>

      {/* Perforation: a dashed line down the join, with a notch punched out at the top and bottom. */}
      <div
        aria-hidden
        className="relative w-0 self-stretch border-l-2 border-dashed border-white/40 bg-bz-deep"
      >
        <span className="absolute -top-3 -left-3 size-6 rounded-full bg-cream-100" />
        <span className="absolute -bottom-3 -left-3 size-6 rounded-full bg-cream-100" />
      </div>

      {/* Stub */}
      <div className="flex w-[124px] shrink-0 flex-col items-center justify-center gap-2 bg-bz-deep px-2.5 py-4 text-center text-white md:w-[160px]">
        <p className="text-[11px] font-bold tracking-widest text-bz-aqua uppercase">
          Use code
        </p>
        <button
          type="button"
          onClick={copyCode}
          aria-label={
            copied ? `Code ${PROMO_CODE} copied` : `Copy code ${PROMO_CODE}`
          }
          className="flex w-full flex-col items-center gap-1 rounded-button border-2 border-dashed border-white/60 px-1 py-2 transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white active:scale-[0.97]"
        >
          <span className="text-sm font-extrabold tracking-[0.02em] md:text-lg">
            {PROMO_CODE}
          </span>
          <span className="flex items-center gap-1 text-[11px] font-semibold text-white/85">
            {copied ? (
              <Check aria-hidden className="size-3" strokeWidth={3} />
            ) : (
              <Copy aria-hidden className="size-3" />
            )}
            {copied ? "Copied" : "Tap to copy"}
          </span>
        </button>
        <span aria-live="polite" className="sr-only">
          {copied ? "Copied" : ""}
        </span>
      </div>
    </section>
  );
}
