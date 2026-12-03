/**
 * Frontend data shapes. These mirror the design doc's data model (Section 8) and will be
 * replaced/confirmed by the real API types once the backend exists.
 */

export type Area = {
  id: string;
  name: string;
  /** Approximate centre of the area. */
  lat: number;
  lng: number;
};

export type Vendor = {
  id: string;
  name: string;
  areaId: string;
  lat: number;
  lng: number;
  verified: boolean;
  /** 0–5 */
  rating: number;
  ratingCount: number;
  /** Opening and closing time today, 24h "HH:MM" (local Enugu time). */
  opensAt: string;
  closesAt: string;
  isOpen: boolean;
  /** Delivery fee in naira. Undefined if the vendor is pickup-only. */
  deliveryFee?: number;
  /** Typical delivery time in minutes. */
  etaMinutes?: number;
  /** Cover photo (mock: the vendor's most popular dish photo). */
  imageUrl?: string;
};

export type DishCategory = "rice" | "swallow" | "soup" | "beans" | "noodles" | "grills" | "snacks" | "breakfast" | "drinks";

export type Dish = {
  id: string;
  name: string;
  vendorId: string;
  vendorName: string;
  /** Name of the vendor's area, shown when the customer has not picked an area yet. */
  areaName: string;
  /** Distance from the customer's area, in km. Undefined until an area is chosen. */
  distanceKm?: number;
  /** Price in whole naira. */
  price: number;
  /** ISO timestamp of the last price/availability update from the vendor. */
  updatedAt: string;
  /** Orderable right now: in stock AND the kitchen is open. */
  available: boolean;
  /** Whether the kitchen is open. When false, `available` is false too, but the reason is "closed", not "sold out". */
  vendorOpen: boolean;
  /** Delivery fee in naira. Undefined if the vendor is pickup-only. */
  deliveryFee?: number;
  /** Estimated delivery time in minutes. */
  etaMinutes?: number;
  imageUrl?: string;
  category: DishCategory;
  /** Vendor rating shown on the dish card (dishes are rated via their vendor). */
  rating: number;
  ratingCount: number;
  /** Mock popularity score used for "Popular in Enugu". */
  popularity: number;
};
