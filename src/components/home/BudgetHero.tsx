"use client";

import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { ArrowRight, Pencil } from "lucide-react";
import { Chip } from "@/components/ui/Chip";
import { formatNaira, formatNairaShort } from "@/lib/format";

const QUICK_BUDGETS = [1500, 3000, 5000];
const MIN_BUDGET = 300;
const MAX_BUDGET = 100000;
const MAX_DIGITS = String(MAX_BUDGET).length;
/** Applied this long after the last keystroke, so "2500" doesn't flash results for ₦2, ₦25, ₦250. */
const COMMIT_DELAY = 600;
/** Placeholder: same size/shape as a real amount, never used as one. */
const PLACEHOLDER = "3,000";

const amountText = (n: number) => new Intl.NumberFormat("en-NG").format(n);
const formatDigits = (digits: string) => (digits ? amountText(Number(digits)) : "");
const isValid = (n: number) => n >= MIN_BUDGET && n <= MAX_BUDGET;
const rangeHint = (n: number) =>
  n < MIN_BUDGET ? `Minimum ${formatNaira(MIN_BUDGET)}` : n > MAX_BUDGET ? `Maximum ${formatNaira(MAX_BUDGET)}` : null;

/**
 * The budget hero: deep teal (solid, no gradient) with a style-C food illustration, the giant
 * budget number (typed directly; it's an input), quick budget chips and the orange "Ask Bestie" button.
 */
export function BudgetHero({
  budget,
  onBudgetChange,
  fitCount,
}: {
  budget: number | null;
  onBudgetChange: (b: number | null) => void;
  /** How many available meals fit the current budget, delivery included. Shown under the amount. */
  fitCount?: number;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [focused, setFocused] = useState(false);
  /** Digits only, while typing. When not focused the field shows `budget` instead. */
  const [draft, setDraft] = useState("");
  const [hint, setHint] = useState<string | null>(null);
  /** Caret position (in digits from the start) to restore after commas are re-inserted. */
  const pendingCaret = useRef<number | null>(null);

  const text = focused ? formatDigits(draft) : budget !== null ? amountText(budget) : "";
  const empty = text === "";

  // Keep the caret on the same digit when commas are added/removed while typing.
  useLayoutEffect(() => {
    const input = inputRef.current;
    const digitsBefore = pendingCaret.current;
    if (!input || digitsBefore === null) return;
    pendingCaret.current = null;
    let pos = 0;
    for (let seen = 0; pos < input.value.length && seen < digitsBefore; pos++) {
      if (/\d/.test(input.value[pos])) seen++;
    }
    input.setSelectionRange(pos, pos);
  }, [draft]);

  // Apply the typed amount after a short pause.
  useEffect(() => {
    if (!focused) return;
    const t = setTimeout(() => {
      if (draft === "") {
        setHint(null);
        if (budget !== null) onBudgetChange(null);
        return;
      }
      const n = Number(draft);
      setHint(rangeHint(n));
      if (isValid(n) && n !== budget) onBudgetChange(n);
    }, COMMIT_DELAY);
    return () => clearTimeout(t);
  }, [draft, focused, budget, onBudgetChange]);

  // One line under the amount, in priority order: range warning, empty prompt, what the budget gets you.
  // The fit count follows the applied budget, so it updates after the pause / Enter / chip, not per keystroke.
  const status: { text: string; warn: boolean } = hint
    ? { text: hint, warn: true }
    : empty
      ? { text: "Type an amount or pick one", warn: false }
      : budget !== null && fitCount !== undefined
        ? fitCount === 0
          ? { text: "Nothing fits yet · try a bit more", warn: true }
          : { text: `${fitCount} ${fitCount === 1 ? "meal fits" : "meals fit"} · delivery included`, warn: false }
        : { text: "", warn: false };

  function commitNow() {
    setFocused(false);
    setHint(null);
    if (draft === "") return onBudgetChange(null);
    const n = Number(draft);
    if (isValid(n)) onBudgetChange(n);
    // Out of range: keep the last good budget (the field falls back to it).
  }

  return (
    <section aria-labelledby="budget-heading" className="relative overflow-hidden rounded-box bg-primary-900 text-white lg:flex lg:min-h-85 lg:flex-col lg:justify-center">
      {/*
        Background illustration (generated in Flow, background recoloured to primary-900 so it
        has no visible edge). Decorative. Phones: corner crop bleeding off the top-right.
        Tablet/desktop: the full scene, top-anchored (so the bottle is never cut) and taller than the card; the bottom bleeds off.
      */}
      <picture>
        <source media="(min-width: 768px)" srcSet="/illustrations/hero-jollof-wide.webp" />
        <img
          src="/illustrations/hero-jollof-corner.webp"
          alt=""
          aria-hidden
          decoding="async"
          className="pointer-events-none absolute -top-1 -right-6 w-[190px] select-none md:-top-3 md:-right-16 md:h-[112%] md:w-auto lg:right-10 lg:h-[120%]"
        />
      </picture>

      <div className="relative px-[18px] pt-[18px] pb-4 md:px-8 md:pt-8 md:pb-8">
        <span className="inline-block rounded-tag bg-accent-500 px-2 py-1 text-[11px] font-extrabold tracking-[0.04em] text-ink uppercase">
          Your budget
        </span>
        <h2 id="budget-heading" className="mt-3 text-[15px] font-bold text-white/85">
          Today you&apos;re spending
        </h2>

        {/* The amount is the input. Tapping the ₦ or the pencil focuses it too. */}
        <div className="mt-1 flex items-start gap-1">
          <label
            htmlFor="budget-amount"
            className={`flex h-[63px] cursor-text items-center leading-none font-extrabold tracking-[-0.04em] tabular-nums md:h-20 md:text-[64px] ${
              // Phones: six-digit amounts step down so they don't run into the illustration (the row has a fixed height, so the hero's height never changes).
              text.length > 6 ? "text-[42px]" : "text-[50px]"
            }`}
          >
            <span aria-hidden className={empty ? "text-white/25" : "text-white/50"}>
              ₦
            </span>
            {/* Grid stack: the invisible copy sizes the field to its digits, so ₦ stays tight. */}
            <span className="inline-grid">
              <span aria-hidden className="invisible col-start-1 row-start-1 whitespace-pre">
                {text || PLACEHOLDER}
              </span>
              <input
                ref={inputRef}
                id="budget-amount"
                type="text"
                // size=1 drops the browser default (~20ch) intrinsic width; the grid copy sets the real width.
                size={1}
                inputMode="numeric"
                enterKeyHint="done"
                autoComplete="off"
                aria-labelledby="budget-heading"
                aria-describedby="budget-hint"
                placeholder={PLACEHOLDER}
                value={text}
                onFocus={() => {
                  setDraft(budget !== null ? String(budget) : "");
                  setFocused(true);
                }}
                onBlur={commitNow}
                onKeyDown={(e) => {
                  if (e.key === "Enter") e.currentTarget.blur();
                  if (e.key === "Escape") {
                    setDraft(budget !== null ? String(budget) : "");
                    setHint(null);
                    e.currentTarget.blur();
                  }
                }}
                onChange={(e) => {
                  const raw = e.target.value;
                  const caret = e.target.selectionStart ?? raw.length;
                  const digits = raw.replace(/\D/g, "").replace(/^0+/, "").slice(0, MAX_DIGITS);
                  pendingCaret.current = Math.min(raw.slice(0, caret).replace(/\D/g, "").length, digits.length);
                  setDraft(digits);
                }}
                className="col-start-1 row-start-1 w-full min-w-0 bg-transparent p-0 text-white caret-accent-500 placeholder:text-white/25 focus:outline-none"
              />
            </span>
          </label>

          {/* Edit cue: bare, faded, top-aligned like a footnote mark. 44px hit area via negative margin.
              Hidden while typing (the caret says it all). No clear button: keyboard delete / chip toggle do that. */}
          {!focused && (
            <button
              type="button"
              aria-label="Type an amount"
              onClick={() => inputRef.current?.focus()}
              className="-m-3 flex size-11 shrink-0 items-center justify-center rounded-button text-white/55 transition active:scale-95 focus-visible:outline-2 focus-visible:outline-white md:mt-[-6px]"
            >
              <Pencil aria-hidden className="size-[18px]" strokeWidth={2.2} />
            </button>
          )}
        </div>

        {/* Helper / range message in one slot that always keeps its space, so the hero never changes height. */}
        <p
          id="budget-hint"
          aria-live="polite"
          className={`mt-2 text-sm font-semibold ${status.warn ? "text-accent-300" : "text-white/85"} ${status.text ? "" : "invisible"}`}
        >
          {/* Non-breaking space keeps the line's height when there's nothing to say. */}
          {status.text || "\u00a0"}
        </p>

        <div className="mt-4 flex max-w-md gap-1.5" role="group" aria-label="Quick budgets">
          {QUICK_BUDGETS.map((n) => (
            <Chip
              key={n}
              tone="dark"
              className="flex-1"
              selected={budget === n}
              aria-label={formatNaira(n)}
              onClick={() => onBudgetChange(budget === n ? null : n)}
            >
              {formatNairaShort(n)}
            </Chip>
          ))}
        </div>

        <Link
          href={budget ? `/chat?budget=${budget}` : "/chat"}
          className="mt-2.5 flex h-11 max-w-md items-center justify-between rounded-button bg-accent-500 pr-1.5 pl-4 text-sm font-extrabold text-cream-100 transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white active:scale-[0.98]"
        >
          Ask Bestie what to eat
          <span aria-hidden className="flex size-8 items-center justify-center rounded-[2px] bg-ink text-white">
            <ArrowRight className="size-4" />
          </span>
        </Link>
      </div>
    </section>
  );
}
