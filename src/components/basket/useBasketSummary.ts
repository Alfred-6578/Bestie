"use client";

import { useMemo } from "react";
import { useArea } from "@/components/area/AreaProvider";
import { MOCK_EPOCH, getDishes, getVendors } from "@/lib/mock/queries";
import { SERVICE_FEE, deliveryCharge, promoDiscount } from "@/lib/pricing";
import type { Dish } from "@/lib/types";
import { useNow } from "@/lib/useNow";
import { useBasket, type Fulfilment } from "./BasketProvider";

export type Group = {
  vendorId: string;
  name: string;
  verified: boolean;
  isOpen: boolean;
  opensAt?: string;
  closesAt?: string;
  etaMinutes?: number;
  deliveryFee?: number;
  areaName?: string;
  lines: {
    key: string;
    dish: Dish;
    qty: number;
    /** Live price + chosen extras, per portion. */ unit: number;
    summary: string[];
  }[];
  choice: Fulfilment;
  /** This kitchen's delivery charge (0 for pickup). */
  charge: number;
  // Each kitchen is its own order, so each has its own totals.
  count: number;
  itemsTotal: number;
  service: number;
  /** Promo discount on THIS order. The first-order promo goes to the first kitchen that qualifies. */
  discount: number;
  total: number;
  /** This kitchen is closed or one of its dishes is sold out: it can't be checked out as is. */
  blocked: boolean;
  needsAddress: boolean;
};

/**
 * The basket resolved against live data and priced, one order per kitchen (own delivery/pickup choice,
 * delivery charge, service fee and total). Used by the basket page and checkout so both always agree.
 * Availability and prices are looked up live, not from the snapshot saved when a dish was added.
 */
export function useBasketSummary() {
  const { lines, fulfilment, promo } = useBasket();
  const { area } = useArea();
  const now = useNow() ?? MOCK_EPOCH;

  const liveDishes = useMemo(
    () => new Map(getDishes(area?.id, now).map((d) => [d.id, d])),
    [area?.id, now],
  );
  const vendors = useMemo(
    () => new Map(getVendors(area?.id).map((v) => [v.id, v])),
    [area?.id],
  );

  const groups = useMemo<Group[]>(() => {
    const byVendor = new Map<string, Group>();
    for (const l of lines) {
      const dish = liveDishes.get(l.dish.id) ?? l.dish;
      const v = vendors.get(dish.vendorId);
      let g = byVendor.get(dish.vendorId);
      if (!g) {
        const feeKnown = v ? v.deliveryFee : dish.deliveryFee;
        const choice: Fulfilment =
          feeKnown === undefined
            ? "pickup"
            : (fulfilment[dish.vendorId] ?? "delivery");
        g = {
          vendorId: dish.vendorId,
          name: v?.name ?? dish.vendorName,
          verified: v?.verified ?? false,
          isOpen: v ? v.isOpen : dish.vendorOpen,
          opensAt: v?.opensAt,
          closesAt: v?.closesAt,
          etaMinutes: v?.etaMinutes ?? dish.etaMinutes,
          deliveryFee: feeKnown,
          areaName: v?.areaName ?? dish.areaName,
          lines: [],
          choice,
          charge: deliveryCharge(feeKnown, choice),
          count: 0,
          itemsTotal: 0,
          service: SERVICE_FEE,
          discount: 0,
          total: 0,
          blocked: false,
          needsAddress: choice === "delivery",
        };
        byVendor.set(dish.vendorId, g);
      }
      g.lines.push({
        key: l.key,
        dish,
        qty: l.qty,
        unit: dish.price + l.extra,
        summary: l.summary,
      });
    }
    const list = [...byVendor.values()];
    // The first-order promo applies to ONE order: the first kitchen (in basket order) that meets its minimum.
    let promoGiven = false;
    for (const g of list) {
      g.count = g.lines.reduce((n, l) => n + l.qty, 0);
      g.itemsTotal = g.lines.reduce((n, l) => n + l.qty * l.unit, 0);
      const off = promoGiven ? 0 : promoDiscount(promo, g.itemsTotal);
      if (off > 0) promoGiven = true;
      g.discount = off;
      g.total = g.itemsTotal + g.charge + g.service - g.discount;
      g.blocked = !g.isOpen || g.lines.some((l) => !l.dish.available);
    }
    return list;
  }, [lines, liveDishes, vendors, fulfilment, promo]);

  const count = groups.reduce((n, g) => n + g.count, 0);

  return { groups, count, promo };
}
