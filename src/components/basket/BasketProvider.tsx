"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { lineKey } from "@/lib/options";
import { PROMOS } from "@/lib/pricing";
import type { Dish } from "@/lib/types";

/**
 * The basket: dishes from any kitchen, listed under their kitchen. Each kitchen is checked out on
 * its own (own delivery fee, own delivery/pickup choice, own order). Saved in this browser (localStorage)
 * so a reload or sign-in doesn't empty it. Nothing here is a source of truth for money: the
 * backend will recompute everything at checkout.
 */
/** `key` is the dish id, plus its chosen options when it has any (same dish, different choices = separate lines). */
export type BasketLine = {
  key: string;
  dish: Dish;
  qty: number;
  /** Extras added per portion (naira). */ extra: number;
  /** Readable choices: "Large", "No pepper". */ summary: string[];
};
export type AddOptions = { qty?: number; extra?: number; summary?: string[] };
export type Fulfilment = "delivery" | "pickup";

type Stored = {
  lines: BasketLine[];
  /** Per kitchen. A kitchen with no entry defaults to delivery (or pickup if it only does pickup). */
  fulfilment: Record<string, Fulfilment>;
  /** An applied promo code (uppercase), or null. Whether it actually discounts depends on the order. */
  promo: string | null;
};

type BasketContextValue = {
  lines: BasketLine[];
  /** Number of items (sum of quantities). */
  count: number;
  /** Items only (no delivery, fees or discounts). */
  itemsTotal: number;
  /** False until the saved basket has been read, so the page can avoid flashing "empty". */
  ready: boolean;
  fulfilment: Record<string, Fulfilment>;
  promo: string | null;
  add: (dish: Dish, opts?: AddOptions) => void;
  /** Change one basket line by key (+1 / −1); the line disappears at zero. */
  bump: (key: string, delta: 1 | -1) => void;
  /** Takes one away; the line disappears at zero. */
  remove: (dishId: string) => void;
  /** Removes a line entirely, whatever its quantity. */
  removeLine: (dishId: string) => void;
  /** Removes every dish from one kitchen (after that kitchen's order is paid). */
  removeKitchen: (vendorId: string) => void;
  clear: () => void;
  /** Total portions of this dish across all its option variants. */
  qtyOf: (dishId: string) => number;
  setFulfilment: (vendorId: string, value: Fulfilment) => void;
  /** Returns false if the code isn't one we know. */
  applyPromo: (code: string) => boolean;
  clearPromo: () => void;
};

const KEY = "bestie.basket";
const EMPTY: Stored = { lines: [], fulfilment: {}, promo: null };

const BasketContext = createContext<BasketContextValue | null>(null);

function load(): Stored {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return EMPTY;
    const parsed = JSON.parse(raw) as Partial<Stored>;
    return {
      lines: Array.isArray(parsed.lines)
        ? parsed.lines
            .filter((l) => l?.dish?.id && l.qty > 0)
            .map((l) => ({
              ...l,
              key: l.key ?? l.dish.id,
              extra: l.extra ?? 0,
              summary: l.summary ?? [],
            }))
        : [],
      fulfilment:
        parsed.fulfilment && typeof parsed.fulfilment === "object"
          ? parsed.fulfilment
          : {},
      promo: typeof parsed.promo === "string" ? parsed.promo : null,
    };
  } catch {
    return EMPTY; // storage blocked or corrupted: start empty
  }
}

export function BasketProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<Stored>(EMPTY);
  const [ready, setReady] = useState(false);

  // Read the saved basket after mount (the server and first client render both use the empty basket).
  useEffect(() => {
    setState(load());
    setReady(true);
  }, []);

  // Save on every change, once the saved basket has been read.
  useEffect(() => {
    if (!ready) return;
    try {
      window.localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      // Storage unavailable: the basket just won't survive a reload.
    }
  }, [state, ready]);

  const add = useCallback((dish: Dish, opts: AddOptions = {}) => {
    const { qty = 1, extra = 0, summary = [] } = opts;
    const key = lineKey(dish.id, summary);
    setState((s) => {
      const existing = s.lines.find((l) => l.key === key);
      const lines = existing
        ? s.lines.map((l) =>
            l.key === key ? { ...l, dish, qty: l.qty + qty } : l,
          )
        : [...s.lines, { key, dish, qty, extra, summary }];
      return { ...s, lines };
    });
  }, []);

  const bump = useCallback((key: string, delta: 1 | -1) => {
    setState((s) => ({
      ...s,
      lines: s.lines.flatMap((l) =>
        l.key !== key
          ? [l]
          : l.qty + delta > 0
            ? [{ ...l, qty: l.qty + delta }]
            : [],
      ),
    }));
  }, []);

  // Takes one off the most recently added line of this dish (used where variants don't matter, e.g. chat).
  const remove = useCallback((dishId: string) => {
    setState((s) => {
      const i = s.lines.map((l) => l.dish.id).lastIndexOf(dishId);
      if (i < 0) return s;
      const l = s.lines[i];
      return {
        ...s,
        lines:
          l.qty > 1
            ? s.lines.map((x, j) => (j === i ? { ...x, qty: x.qty - 1 } : x))
            : s.lines.filter((_, j) => j !== i),
      };
    });
  }, []);

  const removeLine = useCallback((dishId: string) => {
    setState((s) => ({
      ...s,
      lines: s.lines.filter((l) => l.dish.id !== dishId),
    }));
  }, []);

  const removeKitchen = useCallback((vendorId: string) => {
    setState((s) => {
      const { [vendorId]: _gone, ...fulfilment } = s.fulfilment;
      void _gone;
      return {
        ...s,
        lines: s.lines.filter((l) => l.dish.vendorId !== vendorId),
        fulfilment,
      };
    });
  }, []);

  const clear = useCallback(
    () => setState((s) => ({ ...s, lines: [], fulfilment: {} })),
    [],
  );

  const setFulfilment = useCallback((vendorId: string, value: Fulfilment) => {
    setState((s) => ({
      ...s,
      fulfilment: { ...s.fulfilment, [vendorId]: value },
    }));
  }, []);

  const applyPromo = useCallback((code: string) => {
    const clean = code.trim().toUpperCase();
    if (!(clean in PROMOS)) return false;
    setState((s) => ({ ...s, promo: clean }));
    return true;
  }, []);

  const clearPromo = useCallback(
    () => setState((s) => ({ ...s, promo: null })),
    [],
  );

  const value = useMemo<BasketContextValue>(
    () => ({
      lines: state.lines,
      count: state.lines.reduce((n, l) => n + l.qty, 0),
      itemsTotal: state.lines.reduce(
        (n, l) => n + l.qty * (l.dish.price + l.extra),
        0,
      ),
      ready,
      fulfilment: state.fulfilment,
      promo: state.promo,
      add,
      bump,
      remove,
      removeLine,
      removeKitchen,
      clear,
      qtyOf: (id) =>
        state.lines
          .filter((l) => l.dish.id === id)
          .reduce((n, l) => n + l.qty, 0),
      setFulfilment,
      applyPromo,
      clearPromo,
    }),
    [
      state,
      ready,
      add,
      bump,
      remove,
      removeLine,
      removeKitchen,
      clear,
      setFulfilment,
      applyPromo,
      clearPromo,
    ],
  );

  return (
    <BasketContext.Provider value={value}>{children}</BasketContext.Provider>
  );
}

export function useBasket(): BasketContextValue {
  const ctx = useContext(BasketContext);
  if (!ctx) throw new Error("useBasket must be used inside <BasketProvider>");
  return ctx;
}
