"use client";

import Link from "next/link";
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { CalendarDays, Info, MapPin, Minus, Plus, Star } from "lucide-react";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { Badge } from "@/components/ui/Tag";
import { BudgetMeter } from "@/components/ui/BudgetMeter";
import { buttonClasses } from "@/components/ui/Button";
import { formatNaira } from "@/lib/format";
import type { Listing } from "@/lib/mock/listings";
import { TILE_ICON } from "@/lib/verticals";

/**
 * Details sheet for Shop, Stay and Watch listings: the same bottom sheet / centred modal as the food one.
 * Any ListingCard opens it with `useListingDetails().openListing(listing, budget)`. Checkout only exists
 * for food, so the main action hands over to Ask Bestyy with the listing, quantity and budget.
 */
type Ctx = { openListing: (l: Listing, budget?: number) => void };
const ListingDetailsContext = createContext<Ctx>({ openListing: () => {} });
export const useListingDetails = () => useContext(ListingDetailsContext);

export function ListingDetailsProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<{
    listing: Listing;
    budget?: number;
  } | null>(null);
  const [open, setOpen] = useState(false);
  const openListing = useCallback((listing: Listing, budget?: number) => {
    setState({ listing, budget });
    setOpen(true);
  }, []);
  const value = useMemo(() => ({ openListing }), [openListing]);
  return (
    <ListingDetailsContext.Provider value={value}>
      {children}
      <ListingSheet state={state} open={open} onClose={() => setOpen(false)} />
    </ListingDetailsContext.Provider>
  );
}

const COPY = {
  shop: { qty: "Quantity", unit: "item", cta: "Order" },
  stay: { qty: "Nights", unit: "night", cta: "Book" },
  watch: { qty: "Tickets", unit: "ticket", cta: "Get tickets" },
} as const;

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter((w) => /^[A-Za-z]/.test(w))
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join("");

function Row({
  label,
  value,
  strong = false,
}: {
  label: string;
  value: ReactNode;
  strong?: boolean;
}) {
  return (
    <div
      className={`flex items-baseline justify-between gap-3 tabular-nums ${strong ? "text-[15px] font-extrabold text-ink" : "text-sm text-ink-muted"}`}
    >
      <dt>{label}</dt>
      <dd className={strong ? "" : "font-semibold text-ink"}>{value}</dd>
    </div>
  );
}

function ListingSheet({
  state,
  open,
  onClose,
}: {
  state: { listing: Listing; budget?: number } | null;
  open: boolean;
  onClose: () => void;
}) {
  const [qty, setQty] = useState(1);
  // Reset to 1 whenever a different listing opens (set during render, not in an effect).
  const [seen, setSeen] = useState<string | null>(null);
  if (state && state.listing.id !== seen) {
    setSeen(state.listing.id);
    setQty(1);
  }

  if (!state)
    return (
      <BottomSheet open={false} onClose={onClose} title="Details" media>
        {null}
      </BottomSheet>
    );

  const { listing, budget } = state;
  const copy = COPY[listing.vertical];
  const Icon = TILE_ICON[listing.category];
  const sold = !listing.available;
  const delivery = listing.deliveryFee ?? 0;
  const itemCost = listing.price * qty;
  const total = itemCost + delivery;
  const facts = listing.meta ? [listing.meta.replaceAll(" · ", " · ")] : [];
  const query = new URLSearchParams({
    v: listing.vertical,
    qty: String(qty),
    ...(budget !== undefined ? { budget: String(budget) } : {}),
  });

  const footer = (
    <div className="flex gap-3">
      <div
        role="group"
        aria-label={copy.qty}
        className="flex h-13 shrink-0 items-center rounded-button bg-cream-200 text-ink"
      >
        <button
          type="button"
          onClick={() => setQty((q) => Math.max(1, q - 1))}
          disabled={qty <= 1 || sold}
          aria-label={`One less ${copy.unit}`}
          className="flex h-full w-12 items-center justify-center rounded-l-button transition focus-visible:outline-2 focus-visible:outline-primary-600 active:scale-90 disabled:opacity-40"
        >
          <Minus aria-hidden className="size-5" strokeWidth={2.6} />
        </button>
        <span
          aria-live="polite"
          className="min-w-7 text-center text-base font-extrabold tabular-nums"
        >
          {qty}
        </span>
        <button
          type="button"
          onClick={() => setQty((q) => Math.min(10, q + 1))}
          disabled={qty >= 10 || sold}
          aria-label={`One more ${copy.unit}`}
          className="flex h-full w-12 items-center justify-center rounded-r-button transition focus-visible:outline-2 focus-visible:outline-primary-600 active:scale-90 disabled:opacity-40"
        >
          <Plus aria-hidden className="size-5" strokeWidth={2.6} />
        </button>
      </div>
      {sold ? (
        <span
          className={`${buttonClasses({ size: "lg", fullWidth: true })} pointer-events-none opacity-50`}
        >
          Not available
        </span>
      ) : (
        <Link
          href={`/chat?${query}`}
          onClick={onClose}
          className={buttonClasses({ size: "lg", fullWidth: true })}
        >
          {copy.cta} · {formatNaira(total)}
        </Link>
      )}
    </div>
  );

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title={listing.name}
      media
      footer={footer}
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-accent-100">
        {listing.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element -- mock/static photo
          <img
            src={listing.imageUrl}
            alt=""
            className="size-full object-cover"
          />
        ) : (
          Icon && (
            <Icon
              aria-hidden
              className="absolute top-1/2 left-1/2 size-24 -translate-x-1/2 -translate-y-1/2 text-bz-deep"
              strokeWidth={1.3}
            />
          )
        )}
        {listing.tag && (
          <span className="absolute top-3 left-3">
            <Badge variant="solid">{listing.tag}</Badge>
          </span>
        )}
      </div>

      <div className="flex flex-col gap-4 px-5 pt-4 pb-5">
        <div>
          <h2 className="text-[22px] leading-tight font-extrabold tracking-[-0.02em] text-ink">
            {listing.name}
          </h2>
          <p className="font-display mt-1 text-[26px] leading-none font-extrabold tabular-nums text-ink">
            {formatNaira(listing.price)}
            {listing.unit && (
              <span className="ml-1.5 text-sm font-semibold text-ink-muted">
                {listing.unit}
              </span>
            )}
          </p>
        </div>

        <div className="flex items-center gap-3 rounded-card bg-cream-100 p-3">
          <span
            aria-hidden
            className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary-900 text-sm font-extrabold tracking-wide text-white"
          >
            {initials(listing.provider)}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[14.5px] font-extrabold text-ink">
              {listing.provider}
            </span>
            <span className="mt-0.5 flex items-center gap-1 text-xs font-bold text-ink">
              <Star
                aria-hidden
                className="size-3.5 shrink-0 fill-accent-500 text-accent-500"
              />
              {listing.rating.toFixed(1)}
              <span className="sr-only"> stars</span>
              <span className="truncate font-medium text-ink-muted">
                ({listing.ratingCount}) · {listing.area}
              </span>
            </span>
          </span>
        </div>

        <section
          aria-label="What you'll pay"
          className="rounded-card border border-cream-200 p-3.5"
        >
          <dl className="flex flex-col gap-1.5">
            <Row
              label={`${qty} ${copy.unit}${qty > 1 ? "s" : ""} × ${formatNaira(listing.price)}`}
              value={formatNaira(itemCost)}
            />
            {listing.vertical === "shop" && (
              <Row
                label="Delivery"
                value={
                  listing.deliveryFee === undefined
                    ? "Pickup only"
                    : delivery === 0
                      ? "Free"
                      : formatNaira(delivery)
                }
              />
            )}
            <div className="my-1 border-t border-cream-200" />
            <Row label="Total" value={formatNaira(total)} strong />
          </dl>
          <div className="mt-3">
            {budget !== undefined ? (
              <BudgetMeter spent={total} budget={budget} />
            ) : (
              <p className="text-xs font-medium text-ink-muted">
                Set a budget on Home and this shows what&apos;s left.
              </p>
            )}
          </div>
        </section>

        <ul className="flex flex-col gap-2.5 text-sm text-ink">
          {facts.map((f) => (
            <li key={f} className="flex items-start gap-2.5">
              <Info
                aria-hidden
                className="mt-0.5 size-4.5 shrink-0 text-ink-muted"
              />
              {f}
            </li>
          ))}
          <li className="flex items-start gap-2.5">
            <MapPin
              aria-hidden
              className="mt-0.5 size-4.5 shrink-0 text-ink-muted"
            />
            {listing.area}, Enugu
          </li>
          {listing.vertical !== "shop" && (
            <li className="flex items-start gap-2.5">
              <CalendarDays
                aria-hidden
                className="mt-0.5 size-4.5 shrink-0 text-ink-muted"
              />
              {listing.vertical === "stay"
                ? "Bestyy confirms your dates in the chat."
                : "Bestyy confirms the showtime and seats in the chat."}
            </li>
          )}
          {sold && (
            <li className="font-bold text-warning-700">
              Not available right now.
            </li>
          )}
        </ul>
      </div>
    </BottomSheet>
  );
}
