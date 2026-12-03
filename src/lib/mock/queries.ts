/**
 * Mock "API". Same shape the screens will later get from the backend, so swapping this
 * file for real fetch calls should not require changing the UI components.
 */
import type { Area, Dish, DishCategory, Vendor } from "@/lib/types";
import { AREAS, RAW_DISHES, VENDORS } from "./data";
import { photoUrl } from "./photos";

/** Straight-line distance in km (haversine). Good enough for mock "near you". */
function distanceKm(aLat: number, aLng: number, bLat: number, bLng: number): number {
  const R = 6371;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(bLat - aLat);
  const dLng = toRad(bLng - aLng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(aLat)) * Math.cos(toRad(bLat)) * Math.sin(dLng / 2) ** 2;
  return Math.round(2 * R * Math.asin(Math.sqrt(h)) * 10) / 10;
}

export function getAreas(): Area[] {
  return AREAS;
}

export function getArea(id: string | null | undefined): Area | undefined {
  return id ? AREAS.find((a) => a.id === id) : undefined;
}

const areaName = (id: string) => AREAS.find((a) => a.id === id)?.name ?? "Enugu";

export type VendorWithDistance = Vendor & { areaName: string; distanceKm?: number; fromPrice: number };

/**
 * `now` is the reference time for mock "last updated" timestamps. Pass the client clock
 * (useNow) or MOCK_EPOCH during server rendering. Never call new Date() here: pages are
 * prerendered, so the server clock would be baked into the HTML.
 */
export const MOCK_EPOCH = Date.UTC(2026, 11, 1, 12, 0, 0);

export function getDishes(areaId: string | null | undefined, now: number): Dish[] {
  const area = getArea(areaId);
  return RAW_DISHES.map((raw) => {
    const vendor = VENDORS.find((v) => v.id === raw.vendorId)!;
    return {
      id: raw.id,
      name: raw.name,
      vendorId: vendor.id,
      vendorName: vendor.name,
      areaName: areaName(vendor.areaId),
      distanceKm: area ? distanceKm(area.lat, area.lng, vendor.lat, vendor.lng) : undefined,
      price: raw.price,
      updatedAt: new Date(now - raw.updatedMinsAgo * 60000).toISOString(),
      // A closed vendor's dishes cannot be ordered right now.
      available: raw.available && vendor.isOpen,
      vendorOpen: vendor.isOpen,
      deliveryFee: vendor.deliveryFee,
      etaMinutes: vendor.etaMinutes,
      category: raw.category,
      popularity: raw.popularity,
      imageUrl: raw.photo ? photoUrl(raw.photo) : undefined,
      rating: vendor.rating,
      ratingCount: vendor.ratingCount,
    };
  });
}

export function getVendors(areaId?: string | null): VendorWithDistance[] {
  const area = getArea(areaId);
  return VENDORS.map((v) => ({
    ...v,
    areaName: areaName(v.areaId),
    distanceKm: area ? distanceKm(area.lat, area.lng, v.lat, v.lng) : undefined,
    fromPrice: Math.min(...RAW_DISHES.filter((d) => d.vendorId === v.id).map((d) => d.price)),
    imageUrl: coverPhoto(v.id),
  }));
}

export function getVendor(id: string, areaId?: string | null): VendorWithDistance | undefined {
  return getVendors(areaId).find((v) => v.id === id);
}

/** The vendor's most popular dish that has a photo. */
function coverPhoto(vendorId: string): string | undefined {
  const best = RAW_DISHES.filter((d) => d.vendorId === vendorId && d.photo).sort((a, b) => b.popularity - a.popularity)[0];
  return best?.photo ? photoUrl(best.photo) : undefined;
}

/** Nearest first when an area is chosen; otherwise keep the given order. */
export function byDistance<T extends { distanceKm?: number }>(items: T[]): T[] {
  return [...items].sort((a, b) => (a.distanceKm ?? 0) - (b.distanceKm ?? 0));
}

/** Category order on Home. Icons live in components/illustrations/CategoryIcons. */
export const CATEGORIES: { id: DishCategory; label: string }[] = [
  { id: "rice", label: "Rice" },
  { id: "swallow", label: "Swallow" },
  { id: "soup", label: "Soups" },
  { id: "beans", label: "Beans" },
  { id: "noodles", label: "Noodles" },
  { id: "grills", label: "Grills" },
  { id: "snacks", label: "Snacks" },
  { id: "breakfast", label: "Breakfast" },
  { id: "drinks", label: "Drinks" },
];
