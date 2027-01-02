"use client";

import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { ArrowRight, Pencil, type LucideIcon } from "lucide-react";
import { DishThumb } from "@/components/food/DishThumb";
import { Chip } from "@/components/ui/Chip";
import type { DishCategory } from "@/lib/types";
import { formatNaira, formatNairaShort } from "@/lib/format";
import {
  VERTICALS,
  VERTICAL_IDS,
  type Vertical,
  type VerticalConfig,
} from "@/lib/verticals";

/** Applied this long after the last keystroke, so "2500" doesn't flash results for ₦2, ₦25, ₦250. */
const COMMIT_DELAY = 600;

const amountText = (n: number) => new Intl.NumberFormat("en-NG").format(n);
const formatDigits = (digits: string) =>
  digits ? amountText(Number(digits)) : "";

const rangeHint = (n: number, c: VerticalConfig) =>
  n < c.min
    ? `Minimum ${formatNaira(c.min)}`
    : n > c.max
      ? `Maximum ${formatNaira(c.max)}`
      : null;

/** The left half of the hero: heading, the amount (an input), quick chips and the Ask Bestyy button. Remounted per vertical so its typing state resets. */
function BudgetControls({
  config,
  budget,
  onBudgetChange,
  fitCount,
}: {
  config: VerticalConfig;
  budget: number | null;
  onBudgetChange: (b: number | null) => void;
  /** How many things fit the current budget. Shown under the amount. */
  fitCount?: number;
}) {
  const MAX_DIGITS = String(config.max).length;
  const PLACEHOLDER = config.placeholder;
  const inputRef = useRef<HTMLInputElement>(null);
  const [focused, setFocused] = useState(false);
  /** Digits only, while typing. When not focused the field shows `budget` instead. */
  const [draft, setDraft] = useState("");
  const [hint, setHint] = useState<string | null>(null);
  /** Caret position (in digits from the start) to restore after commas are re-inserted. */
  const pendingCaret = useRef<number | null>(null);

  const text = focused
    ? formatDigits(draft)
    : budget !== null
      ? amountText(budget)
      : "";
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
      setHint(rangeHint(n, config));
      if (n >= config.min && n <= config.max && n !== budget) onBudgetChange(n);
    }, COMMIT_DELAY);
    return () => clearTimeout(t);
  }, [draft, focused, budget, onBudgetChange, config]);

  // One line under the amount, in priority order: range warning, empty prompt, what the budget gets you.
  // The fit count follows the applied budget, so it updates after the pause / Enter / chip, not per keystroke.
  const status: { text: string; warn: boolean } = hint
    ? { text: hint, warn: true }
    : empty
      ? { text: "Type or pick one", warn: false }
      : budget !== null && fitCount !== undefined
        ? fitCount === 0
          ? { text: "Nothing fits yet · try a bit more", warn: true }
          : {
              text: `${fitCount} ${fitCount === 1 ? config.fitOne : config.fitMany} · ${config.fitNote}`,
              warn: false,
            }
        : { text: "", warn: false };

  function commitNow() {
    setFocused(false);
    setHint(null);
    if (draft === "") return onBudgetChange(null);
    const n = Number(draft);
    if (n >= config.min && n <= config.max) onBudgetChange(n);
    // Out of range: keep the last good budget (the field falls back to it).
  }

  const chatHref = `/chat${config.id === "eat" ? "" : `?v=${config.id}`}${budget ? `${config.id === "eat" ? "?" : "&"}budget=${budget}` : ""}`;

  return (
    <div className="relative px-[18px] pt-3 pb-3.5 md:px-8 md:pt-8 md:pb-8 lg:max-w-[54%]">
      <p className="hidden text-sm font-bold tracking-widest text-bz-aqua uppercase md:block">
        Your budget
      </p>
      <h2
        id="budget-heading"
        className="font-display text-xl font-extrabold tracking-[-0.01em] text-white md:mt-2 md:text-3xl"
      >
        {config.heading}
      </h2>

      {/* The amount is the input. Tapping the ₦ or the pencil focuses it too. */}
      <div className="mt-1 flex items-start gap-1">
        <label
          htmlFor="budget-amount"
          className={`font-display flex h-14 cursor-text items-center leading-none font-extrabold tracking-[-0.04em] tabular-nums md:h-20 md:text-[64px] ${
            // Six-digit amounts step down on phones so they never run off the card (the row has a fixed height, so the hero never changes height).
            text.length > 6 ? "text-[38px]" : "text-[44px]"
          }`}
        >
          <span
            aria-hidden
            className={empty ? "text-white/65" : "text-bz-aqua"}
          >
            ₦
          </span>
          {/* Grid stack: the invisible copy sizes the field to its digits, so ₦ stays tight. */}
          <span className="inline-grid">
            <span
              aria-hidden
              className="invisible col-start-1 row-start-1 whitespace-pre"
            >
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
                const digits = raw
                  .replace(/\D/g, "")
                  .replace(/^0+/, "")
                  .slice(0, MAX_DIGITS);
                pendingCaret.current = Math.min(
                  raw.slice(0, caret).replace(/\D/g, "").length,
                  digits.length,
                );
                setDraft(digits);
              }}
              className="col-start-1 row-start-1 w-full min-w-0 bg-transparent p-0 text-white caret-bz-aqua placeholder:text-white/65 focus:outline-none"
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
        className={`mt-1 w-fit text-sm font-semibold ${status.warn ? "-my-1 rounded-md bg-bz-aqua px-2 py-0.5 font-bold text-bz-ink" : "text-white/85"} ${status.text ? "" : "invisible"}`}
      >
        {/* Non-breaking space keeps the line's height when there's nothing to say. */}
        {status.text || "\u00a0"}
      </p>

      <div
        className="mt-3 flex max-w-md gap-1.5"
        role="group"
        aria-label="Quick budgets"
      >
        {config.quick.map((n) => (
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
        href={chatHref}
        className="mt-2.5 flex h-12 max-w-md items-center justify-between rounded-button bg-white pr-1.5 pl-4 text-sm font-extrabold text-bz-ink transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white active:scale-[0.98]"
      >
        {config.cta}
        <span
          aria-hidden
          className="flex size-9 items-center justify-center rounded-md bg-bz-deep text-white"
        >
          <ArrowRight className="size-4" />
        </span>
      </Link>
    </div>
  );
}

export type HeroTicket = {
  key: string;
  title: string;
  price: number;
  left: number | null;
  unit?: string;
  imageUrl?: string;
  category?: DishCategory;
  icon?: LucideIcon;
};

const PHOTO: Record<Vertical, string> = {
  eat: "/hero/eat.jpg",
  shop: "/hero/shop.jpg",
  stay: "/hero/stay.jpg",
  watch: "/hero/watch.jpg",
};
const COUNT = VERTICAL_IDS.length;
/** Which way we moved on the (wrapping) list of verticals: 1 = forward, -1 = back. */
const directionOf = (from: number, to: number) =>
  (((to - from) % COUNT) + COUNT) % COUNT <= COUNT / 2 ? 1 : -1;

/**
 * The budget hero and the switch between Eat, Shop, Stay and Watch. One full photo fills the hero and crossfades (with a slow settle)
 * to the next vertical; a rail of the four names with a progress line switches between them (across the top on phones, down the right
 * edge on wide screens). The text sits on a flat dark tint, and the heading, amount and chips slide in from the side you moved toward.
 * Solid colours only, one height for every vertical.
 */
export function BudgetHero({
  vertical,
  onVerticalChange,
  budget,
  onBudgetChange,
  fitCount,
  ticket,
}: {
  vertical: Vertical;
  onVerticalChange: (v: Vertical) => void;
  budget: number | null;
  onBudgetChange: (b: number | null) => void;
  fitCount?: number;
  /** The best-fitting thing, as a small card in the corner on wide screens. */
  ticket?: HeroTicket;
}) {
  const config = VERTICALS[vertical];
  const index = VERTICAL_IDS.indexOf(vertical);
  // Which way we moved, so content slides in from that side. Set during render (the documented "adjust state on prop change" pattern).
  const [seen, setSeen] = useState({ index, dir: 1 });
  if (seen.index !== index)
    setSeen({ index, dir: directionOf(seen.index, index) });
  const slide =
    seen.dir > 0
      ? "animate-[hero-from-right_0.4s_cubic-bezier(0.2,0.8,0.2,1)_both]"
      : "animate-[hero-from-left_0.4s_cubic-bezier(0.2,0.8,0.2,1)_both]";
  const TicketIcon = ticket?.icon;

  return (
    <section
      aria-label="Budget"
      className="relative isolate overflow-hidden rounded-2xl bg-bz-ink text-white lg:flex lg:min-h-[500px] lg:flex-col lg:justify-center"
    >
      {/* The photos. They all stay in place and fade, so switching is a crossfade; the active one settles from a slight zoom. Decorative. */}
      <div aria-hidden className="absolute inset-0 -z-10">
        {VERTICAL_IDS.map((id) => (
          // eslint-disable-next-line @next/next/no-img-element -- static hero photos
          <img
            key={id}
            src={PHOTO[id]}
            alt=""
            decoding="async"
            className={`absolute inset-0 size-full object-cover transition-[opacity,transform] duration-[900ms] ease-out motion-reduce:transition-none ${id === vertical ? "scale-100 opacity-100" : "scale-[1.06] opacity-0"}`}
          />
        ))}
        {/* Flat tint so the text stays readable on any photo (no gradient). */}
        <div className="absolute inset-0 bg-bz-ink/60" />
      </div>

      {/* The switch, phones and tablets: a segmented control. The white pill slides under the active tab (a quarter of the width each). */}
      <div className="relative z-20 px-[18px] pt-4 md:px-8 md:pt-6 lg:hidden">
        <div
          role="tablist"
          aria-label="What do you need?"
          className="relative grid max-w-md grid-cols-4 rounded-full bg-bz-ink/55 p-1"
        >
          <span
            aria-hidden
            className="absolute inset-y-1 left-1 w-[calc((100%-0.5rem)/4)] rounded-full bg-white transition-transform duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)] motion-reduce:transition-none"
            style={{ transform: `translateX(${index * 100}%)` }}
          />
          {VERTICAL_IDS.map((id) => {
            const v = VERTICALS[id];
            const Icon = v.icon;
            const active = id === vertical;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onVerticalChange(id)}
                className={`relative z-10 flex h-11 items-center justify-center gap-1.5 rounded-full text-sm font-extrabold transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white motion-reduce:transition-none ${active ? "text-bz-ink" : "text-white"}`}
              >
                <Icon aria-hidden className="size-4" strokeWidth={2.2} />
                {v.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* The switch, wide screens: a rail down the right edge, each name with a progress line that fills under the active one. */}
      <div
        role="tablist"
        aria-label="What do you need?"
        className="absolute inset-y-0 right-10 z-20 hidden w-44 content-center gap-1 lg:grid"
      >
        {VERTICAL_IDS.map((id) => {
          const v = VERTICALS[id];
          const Icon = v.icon;
          const active = id === vertical;
          return (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onVerticalChange(id)}
              className={`group rounded-md py-2 text-left transition-opacity duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white motion-reduce:transition-none ${active ? "opacity-100" : "opacity-75 hover:opacity-100"}`}
            >
              <span className="flex items-center gap-2 text-lg font-extrabold">
                <Icon aria-hidden className="size-5" strokeWidth={2.2} />
                {v.label}
              </span>
              <span
                aria-hidden
                className="mt-2 block h-[3px] rounded-full bg-white/30"
              >
                <span
                  className={`block h-full rounded-full bg-bz-aqua transition-[width] duration-700 ease-out motion-reduce:transition-none ${active ? "w-full" : "w-0"}`}
                />
              </span>
            </button>
          );
        })}
      </div>

      <div
        key={`controls-${vertical}`}
        className={`relative z-10 ${slide} motion-reduce:animate-none`}
      >
        <BudgetControls
          config={config}
          budget={budget}
          onBudgetChange={onBudgetChange}
          fitCount={fitCount}
        />
      </div>

      {ticket && (
        <div
          key={ticket.key}
          className="absolute right-10 bottom-8 z-10 hidden w-64 animate-[rise_0.5s_ease-out_both] items-center gap-3 rounded-2xl bg-white p-2.5 pr-4 text-bz-ink shadow-float motion-reduce:animate-none lg:flex"
        >
          <div className="flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-bz-mint">
            {ticket.category ? (
              <DishThumb
                imageUrl={ticket.imageUrl}
                category={ticket.category}
                fill
              />
            ) : (
              TicketIcon && (
                <TicketIcon
                  aria-hidden
                  className="size-7 text-bz-deep"
                  strokeWidth={1.6}
                />
              )
            )}
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-extrabold">{ticket.title}</p>
            <p className="text-sm font-bold tabular-nums">
              {formatNaira(ticket.price)}
              {ticket.unit && (
                <span className="font-semibold text-bz-ink/70">
                  {" "}
                  {ticket.unit}
                </span>
              )}
              {ticket.left !== null && ticket.left >= 0 && (
                <span className="font-semibold text-bz-deep">
                  {" "}
                  · {formatNaira(ticket.left)} left
                </span>
              )}
            </p>
          </div>
        </div>
      )}
    </section>
  );
}
