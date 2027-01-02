"use client";

import { useCallback, useMemo } from "react";
import type { DishCategory } from "./types";
import { useStoredState } from "./useStoredState";

/**
 * MOCK orders, saved in this browser when a payment succeeds. The real app gets orders and their
 * status from the backend; here the status is simply derived from how long ago the order was placed.
 */
export type OrderLine = {
  dishId: string;
  name: string;
  qty: number;
  /** Per portion, extras included. */ price: number;
  /** Chosen options: "Large", "No pepper". */ options?: string[];
  imageUrl?: string;
  category: DishCategory;
};

export type Order = {
  id: string;
  vendorId: string;
  vendorName: string;
  /** ms since epoch */
  placedAt: number;
  fulfilment: "delivery" | "pickup";
  /** Kitchen's typical delivery time, minutes. */
  etaMinutes: number;
  area?: string;
  street?: string;
  note?: string;
  method: "card" | "transfer";
  lines: OrderLine[];
  itemsTotal: number;
  delivery: number;
  service: number;
  discount: number;
  total: number;
};

const KEY = "bestie.orders";
const MIN = 60_000;

export function useOrders() {
  const [raw, setRaw] = useStoredState(KEY, "[]");
  const orders = useMemo<Order[]>(() => {
    try {
      const parsed = JSON.parse(raw ?? "[]");
      return Array.isArray(parsed)
        ? (parsed as Order[]).sort((a, b) => b.placedAt - a.placedAt)
        : [];
    } catch {
      return [];
    }
  }, [raw]);
  const addOrder = useCallback(
    (order: Order) => {
      try {
        const current = JSON.parse(window.localStorage.getItem(KEY) ?? "[]");
        setRaw(
          JSON.stringify([order, ...(Array.isArray(current) ? current : [])]),
        );
      } catch {
        setRaw(JSON.stringify([order]));
      }
    },
    [setRaw],
  );
  return { orders, addOrder };
}

export type Step = {
  key: string;
  label: string;
  detail: string;
  at: number;
  done: boolean;
  current: boolean;
};

/**
 * Where an order is right now. Delivery: placed → preparing (2 min) → on the way (about half the
 * kitchen's time) → delivered (its full time). Pickup: placed → preparing → ready (15 min) → collected
 * (an hour after placing). `finished` orders move to "Past".
 */
export function orderProgress(order: Order, nowMs: number) {
  const t = order.placedAt;
  // The shared clock ticks once a minute, so it can lag a just-placed order: never show it as "not started".
  const now = Math.max(nowMs, t);
  const delivery = order.fulfilment === "delivery";
  const eta = Math.max(order.etaMinutes, 10);
  const plan = delivery
    ? [
        {
          key: "placed",
          label: "Order placed",
          detail: "The kitchen has your order.",
          at: t,
        },
        {
          key: "preparing",
          label: "Preparing your food",
          detail: `${order.vendorName} is cooking.`,
          at: t + 2 * MIN,
        },
        {
          key: "onway",
          label: "On the way",
          detail: "Your rider is heading to you.",
          at: t + Math.round(eta * 0.55) * MIN,
        },
        {
          key: "done",
          label: "Delivered",
          detail: "Enjoy your meal!",
          at: t + eta * MIN,
        },
      ]
    : [
        {
          key: "placed",
          label: "Order placed",
          detail: "The kitchen has your order.",
          at: t,
        },
        {
          key: "preparing",
          label: "Preparing your food",
          detail: `${order.vendorName} is cooking.`,
          at: t + 2 * MIN,
        },
        {
          key: "ready",
          label: "Ready for pickup",
          detail: `Collect it from ${order.vendorName}.`,
          at: t + 15 * MIN,
        },
        {
          key: "done",
          label: "Collected",
          detail: "Enjoy your meal!",
          at: t + 60 * MIN,
        },
      ];
  const reached = plan.map((s) => now >= s.at);
  const currentIndex = reached.lastIndexOf(true);
  const steps: Step[] = plan.map((s, i) => ({
    ...s,
    done: reached[i],
    current: i === currentIndex,
  }));
  const finished = reached[reached.length - 1];
  const current = steps[Math.max(currentIndex, 0)];
  const doneAt = plan[plan.length - 1].at;
  /** Minutes until delivery (delivery orders, while active). */
  const minsLeft =
    delivery && !finished ? Math.max(1, Math.ceil((doneAt - now) / MIN)) : null;
  return { steps, current, finished, minsLeft, doneAt, delivery };
}

/** "2:14pm" */
export const clockTime = (ms: number) =>
  new Date(ms)
    .toLocaleTimeString("en-NG", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    })
    .replace(/\s/g, "")
    .toLowerCase();

/** "Today, 2:14pm" · "Yesterday, 9:03am" · "28 Nov, 1:20pm" */
export function placedLabel(ms: number, now: number) {
  const d = new Date(ms);
  const today = new Date(now);
  const dayDiff = Math.round(
    (new Date(
      today.getFullYear(),
      today.getMonth(),
      today.getDate(),
    ).getTime() -
      new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime()) /
      86_400_000,
  );
  const day =
    dayDiff === 0
      ? "Today"
      : dayDiff === 1
        ? "Yesterday"
        : d.toLocaleDateString("en-NG", { day: "numeric", month: "short" });
  return `${day}, ${clockTime(ms)}`;
}
