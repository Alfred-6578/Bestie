import type { Dish } from "./types";

/**
 * What the customer actually pays for one dish: price + delivery (pickup-only = price).
 * Budget maths ("₦X left", "Fits your ₦X") always uses this, never the bare price.
 */
export const dishTotal = (dish: Pick<Dish, "price" | "deliveryFee">) => dish.price + (dish.deliveryFee ?? 0);

/** The one dish in a row that gets the "Bestseller" badge: highest popularity, if it's ≥ 90. */
export function bestsellerId(dishes: Dish[]): string | undefined {
  const top = dishes.filter((d) => d.available).reduce<Dish | undefined>((best, d) => (!best || d.popularity > best.popularity ? d : best), undefined);
  return top && top.popularity >= 90 ? top.id : undefined;
}

/** Flat per-order service fee. MOCK: the business hasn't set this yet; shown as its own line. */
export const SERVICE_FEE = 100;

/** Promo codes. MOCK: real codes and terms come from the backend. */
export const PROMOS = {
  BESTIE500: { label: "₦500 off your first meal", off: 500, minItems: 1500 },
} as const;
export type PromoCode = keyof typeof PROMOS;

/** A kitchen's delivery fee for this order: 0 when picking up or when it only does pickup. */
export const deliveryCharge = (kitchenFee: number | undefined, choice: "delivery" | "pickup") =>
  choice === "delivery" ? (kitchenFee ?? 0) : 0;

/** Discount a promo gives on this order (0 if no code, or the order is under its minimum). */
export function promoDiscount(code: string | null, itemsTotal: number): number {
  if (!code || !(code in PROMOS)) return 0;
  const p = PROMOS[code as PromoCode];
  return itemsTotal >= p.minItems ? p.off : 0;
}
