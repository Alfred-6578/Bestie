"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { ArrowLeft, BadgeCheck, Clock, Heart, MapPin, ShoppingBag, Star } from "lucide-react";
import { useArea } from "@/components/area/AreaProvider";
import { useBasketSummary } from "@/components/basket/useBasketSummary";
import { DishCard } from "@/components/food/DishCard";
import { buttonClasses } from "@/components/ui/Button";
import { Tag } from "@/components/ui/Tag";
import { formatClock, formatDistance, formatNaira, minutesUntil } from "@/lib/format";
import { MOCK_EPOCH, CATEGORIES, getDishes, getVendor } from "@/lib/mock/queries";
import { bestsellerId } from "@/lib/pricing";
import { useNow } from "@/lib/useNow";

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter((w) => /^[A-Za-z]/.test(w))
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join("");

/** A kitchen's page: who they are, whether they're open, and the whole menu. */
export function VendorScreen({ id }: { id: string }) {
  const router = useRouter();
  const [saved, setSaved] = useState(false);
  const { area } = useArea();
  const nowMs = useNow();
  const now = nowMs ?? MOCK_EPOCH;
  const { groups } = useBasketSummary();

  const vendor = useMemo(() => getVendor(id, area?.id), [id, area?.id]);
  const dishes = useMemo(() => getDishes(area?.id, now).filter((d) => d.vendorId === id), [id, area?.id, now]);

  if (!vendor) {
    return (
      <div className="mx-auto flex min-h-[50dvh] max-w-2xl flex-col items-center justify-center rounded-box bg-white px-6 py-10 text-center shadow-card">
        <h1 className="text-2xl font-extrabold tracking-tight text-ink">We can&apos;t find that kitchen</h1>
        <p className="mt-1.5 max-w-xs text-[15px] text-balance text-ink-muted">It may have closed down or the link is wrong.</p>
        <Link href="/home" className={`${buttonClasses({ size: "lg" })} mt-6`}>
          Browse meals
        </Link>
      </div>
    );
  }

  const sections = CATEGORIES.map((c) => ({
    ...c,
    items: dishes.filter((d) => d.category === c.id).sort((a, b) => b.popularity - a.popularity),
  })).filter((s) => s.items.length > 0);
  const star = bestsellerId(dishes);

  const minsLeft = nowMs !== null && vendor.isOpen ? minutesUntil(vendor.closesAt, nowMs) : null;
  const closingSoon = minsLeft !== null && minsLeft > 0 && minsLeft <= 60;
  const where = vendor.distanceKm !== undefined ? formatDistance(vendor.distanceKm) : vendor.areaName;
  const pickupOnly = vendor.deliveryFee === undefined;
  const delivery = pickupOnly ? "Pickup only" : vendor.deliveryFee === 0 ? "Free delivery" : `${formatNaira(vendor.deliveryFee!)} delivery`;

  const mine = groups.find((g) => g.vendorId === id);

  return (
    <div className="mx-auto max-w-7xl pb-6 md:pb-10">
      {/* Cover runs edge to edge from the top corner (phones: the whole screen width, no gap above). */}
      <header className="-mx-4 -mt-4 overflow-hidden bg-white shadow-card md:mx-0 md:mt-0 md:rounded-card">
        <div className="relative aspect-[16/10] overflow-hidden bg-cream-200 sm:aspect-[2/1] md:aspect-[5/1]">
          <div aria-hidden className="absolute inset-0">
            {vendor.imageUrl ? (
              // eslint-disable-next-line @next/next/no-img-element -- mock photos
              <img src={vendor.imageUrl} alt="" decoding="async" className={`size-full object-cover ${vendor.isOpen ? "" : "grayscale-[0.6]"}`} />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element -- static cut-out
              <img src="/categories/all.webp" alt="" className="size-full object-contain p-[6%]" />
            )}
          </div>
          <div className="absolute inset-x-0 top-0 flex items-start justify-between p-3 md:p-4">
            <button
              type="button"
              onClick={() => (window.history.length > 1 ? router.back() : router.push("/home"))}
              aria-label="Back"
              className="flex size-11 items-center justify-center rounded-full bg-white text-ink shadow-card transition hover:shadow-float focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600 md:h-10 md:w-auto md:gap-1.5 md:px-4 md:text-sm md:font-extrabold"
            >
              <ArrowLeft aria-hidden className="size-5 md:size-4" />
              <span className="hidden md:inline">Back</span>
            </button>
            {/* Wishlist: just remembers the tap for now (not saved anywhere yet). */}
            <button
              type="button"
              onClick={() => setSaved((v) => !v)}
              aria-pressed={saved}
              aria-label={saved ? "Remove from wishlist" : "Add to wishlist"}
              className="flex size-11 items-center justify-center rounded-full bg-white text-ink shadow-card transition hover:shadow-float focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600 md:size-10"
            >
              <Heart aria-hidden className={`size-5 transition ${saved ? "fill-accent-500 text-accent-500" : ""}`} />
            </button>
          </div>
        </div>

        <div className="relative px-4 pt-9 pb-4 md:px-5 md:pt-10 md:pb-5">
          <span
            aria-hidden
            className="absolute -top-7 left-4 flex size-14 items-center justify-center rounded-full bg-primary-900 text-lg font-extrabold tracking-wide text-white ring-4 ring-white md:left-5 md:size-16"
          >
            {initials(vendor.name)}
          </span>

          <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
            <h1 className="flex min-w-0 items-center gap-1.5 text-[22px] leading-tight font-extrabold tracking-tight text-ink md:text-3xl">
              <span>{vendor.name}</span>
              {vendor.verified && (
                <>
                  <BadgeCheck aria-hidden className="size-5 shrink-0 fill-primary-400 text-white md:size-6" />
                  <span className="sr-only">(verified)</span>
                </>
              )}
            </h1>
            {vendor.isOpen ? (
              closingSoon ? (
                <span className="rounded-tag bg-accent-500 px-2 py-0.5 text-xs font-extrabold text-ink">Closes in {minsLeft} min</span>
              ) : (
                <Tag tone="success">Open till {formatClock(vendor.closesAt)}</Tag>
              )
            ) : (
              <Tag tone="warning">Closed · opens {formatClock(vendor.opensAt)}</Tag>
            )}
          </div>

          <ul className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[13.5px] font-semibold text-ink-muted">
            <li className="flex items-center gap-1 font-bold text-ink">
              <Star aria-hidden className="size-4 fill-accent-500 text-accent-500" />
              {vendor.rating.toFixed(1)}
              <span className="sr-only"> stars, </span>
              <span className="font-medium text-ink-muted">({vendor.ratingCount} ratings)</span>
            </li>
            <li className="flex items-center gap-1">
              <MapPin aria-hidden className="size-4" />
              {vendor.areaName}
              {vendor.distanceKm !== undefined && ` · ${where} away`}
            </li>
            <li className="flex items-center gap-1">
              <Clock aria-hidden className="size-4" />
              {pickupOnly ? "Pickup only" : `${vendor.etaMinutes ?? "~30"} min`}
              {!pickupOnly && ` · ${delivery}`}
            </li>
          </ul>
        </div>
      </header>

      {!vendor.isOpen && (
        <p role="status" className="mt-3 rounded-card bg-warning-100 px-4 py-3 text-sm font-semibold text-warning-700">
          Ordering opens at {formatClock(vendor.opensAt)}. You can still look at the menu.
        </p>
      )}

      {sections.length > 1 && (
        <nav aria-label="Menu sections" className="-mx-4 mt-4 flex gap-2 overflow-x-auto px-4 [scrollbar-width:none] md:mx-0 md:px-0">
          {sections.map((s) => (
            <a
              key={s.id}
              href={`#menu-${s.id}`}
              className="shrink-0 rounded-full bg-white px-3.5 py-1.5 text-[13px] font-extrabold text-ink shadow-card transition hover:shadow-float focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600"
            >
              {s.label}
            </a>
          ))}
        </nav>
      )}

      <div className="mt-5 flex flex-col gap-7">
        {sections.map((s) => (
          <section key={s.id} id={`menu-${s.id}`} aria-label={s.label} className="scroll-mt-24">
            <h2 className="mb-3 text-[19px] font-extrabold tracking-[-0.01em] text-ink">{s.label}</h2>
            <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4 lg:grid-cols-4">
              {s.items.map((d) => (
                <DishCard key={d.id} dish={d} bestseller={d.id === star} />
              ))}
            </div>
          </section>
        ))}
      </div>

      {mine && mine.count > 0 && (
        <div className="pointer-events-none sticky bottom-[calc(5.25rem+env(safe-area-inset-bottom))] z-20 mt-6 md:bottom-4">
          <Link
            href="/basket"
            className="pointer-events-auto mx-auto flex max-w-xl items-center gap-3 rounded-card bg-brand-gradient px-4 py-3 text-cream-100 shadow-float transition active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600"
          >
            <ShoppingBag aria-hidden className="size-5 shrink-0" />
            <span className="min-w-0 flex-1 truncate text-[15px] font-extrabold">
              View basket · {mine.count} {mine.count === 1 ? "item" : "items"}
            </span>
            <span className="text-[15px] font-extrabold tabular-nums">{formatNaira(mine.itemsTotal)}</span>
          </Link>
        </div>
      )}
    </div>
  );
}
