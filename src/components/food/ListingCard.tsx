"use client";

import { ArrowRight, Star } from "lucide-react";
import { Badge } from "@/components/ui/Tag";
import { formatNaira } from "@/lib/format";
import { listingTotal, type Listing } from "@/lib/mock/listings";
import { useListingDetails } from "@/components/food/ListingDetails";
import { TILE_ICON } from "@/lib/verticals";

/** Soft tile colours behind the icon until a listing has a real photo. Picked from the id so a card never changes colour. */
const TILES = ["bg-accent-100", "bg-accent-300", "bg-cream-200"];
const tileFor = (id: string) =>
  TILES[[...id].reduce((n, c) => n + c.charCodeAt(0), 0) % TILES.length];

/**
 * Card for Shop, Stay and Watch listings. Same anatomy as DishCard (photo, badge, balance, name, provider,
 * rating, then a big price) so the four verticals feel like one app. For now it opens Ask Bestyy with the
 * listing's budget, because checkout only exists for food.
 */
export function ListingCard({
  listing,
  budget,
}: {
  listing: Listing;
  budget?: number;
}) {
  const Icon = TILE_ICON[listing.category];
  const balance =
    budget !== undefined ? budget - listingTotal(listing) : undefined;
  const { openListing } = useListingDetails();

  return (
    <article className="relative flex h-full flex-col rounded-card bg-white p-2 pb-3 shadow-card transition-shadow hover:shadow-float">
      <div
        className={`relative aspect-[10/9] overflow-hidden rounded-media md:aspect-[4/3] ${tileFor(listing.id)}`}
      >
        {listing.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element -- mock/static photo
          <img
            src={listing.imageUrl}
            alt=""
            className="size-full object-cover"
            loading="lazy"
            decoding="async"
          />
        ) : (
          Icon && (
            <Icon
              aria-hidden
              className="absolute top-1/2 left-1/2 size-14 -translate-x-1/2 -translate-y-1/2 text-bz-deep md:size-16"
              strokeWidth={1.5}
            />
          )
        )}
        {listing.tag && (
          <span className="absolute top-2 left-2">
            <Badge variant="solid">{listing.tag}</Badge>
          </span>
        )}
        {balance !== undefined && (
          <span
            className={`absolute bottom-2 left-2 rounded-md px-2 py-1 text-xs font-extrabold tabular-nums ${balance < 0 ? "bg-white text-warning-700" : "bg-bz-aqua text-bz-ink"}`}
          >
            {balance < 0
              ? `⚠ ${formatNaira(-balance)} over`
              : `${formatNaira(balance)} left`}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col px-1 pt-2 md:pt-2.5">
        <h3 className="text-sm leading-snug font-extrabold text-ink md:text-[15px]">
          <button
            type="button"
            onClick={() => openListing(listing, budget)}
            aria-haspopup="dialog"
            className="line-clamp-2 block rounded-tag text-left after:absolute after:inset-0 after:rounded-card after:content-[''] focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-primary-600"
          >
            {listing.name}
          </button>
        </h3>
        <p className="mt-0.5 truncate text-xs font-medium text-ink-muted md:text-[13px]">
          {listing.provider} · {listing.area}
        </p>
        <p className="mt-1 flex min-w-0 items-center gap-1 text-xs font-bold text-ink md:text-[13px]">
          <Star
            aria-hidden
            className="size-3 shrink-0 fill-accent-500 text-accent-500 md:size-3.5"
          />
          <span>
            {listing.rating.toFixed(1)}
            <span className="sr-only"> stars</span>
          </span>
          <span className="truncate font-medium text-ink-muted">
            ({listing.ratingCount})
          </span>
        </p>
        <p className="mt-0.5 line-clamp-1 text-xs font-medium text-ink-muted">
          {listing.meta}
        </p>

        <div className="mt-auto flex items-end justify-between gap-1 pt-2">
          <div className="min-w-0">
            <span className="font-display block text-xl leading-tight font-extrabold tracking-[-0.01em] text-ink tabular-nums md:text-2xl">
              {formatNaira(listing.price)}
              {listing.unit && (
                <span className="ml-1 text-xs font-semibold tracking-normal text-ink-muted">
                  {listing.unit}
                </span>
              )}
            </span>
            {listing.deliveryFee !== undefined && (
              <span className="block truncate text-xs font-medium text-ink-muted">
                +{formatNaira(listing.deliveryFee)} delivery
              </span>
            )}
          </div>
          <span
            aria-hidden
            className="flex size-[34px] shrink-0 items-center justify-center rounded-full bg-bz-deep text-white"
          >
            <ArrowRight className="size-4.5" strokeWidth={2.6} />
          </span>
        </div>
      </div>
    </article>
  );
}
