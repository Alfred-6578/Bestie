import { CATEGORIES, type VendorWithDistance } from "./mock/queries";
import { getArea } from "./mock/queries";
import { dishTotal } from "./pricing";
import type { Dish, DishCategory } from "./types";

/**
 * Browse/search state lives in the URL (so links like "View all" and the footer's area links work,
 * and the back button restores a search). This file turns the URL into filters and applies them.
 * The matching is a MOCK: plain word matching on names. A real backend replaces it.
 */
export type Sort = "popular" | "cheapest" | "nearest";
export type Tab = "meals" | "kitchens";

export type BrowseParams = {
  q: string;
  cat: DishCategory | null;
  /** Highest item price (food only). */
  max: number | null;
  /** Highest all-in price (food + delivery), from "Fits your budget". */
  budget: number | null;
  open: boolean;
  sort: Sort;
  /** Only kitchens in this area (the footer's "Cheap food in Asata"). */
  area: string | null;
  tab: Tab;
};

export const SORTS: { id: Sort; label: string }[] = [
  { id: "popular", label: "Popular" },
  { id: "cheapest", label: "Cheapest" },
  { id: "nearest", label: "Nearest" },
];

export const MAX_OPTIONS = [1000, 1500, 2000, 3000, 5000];

type Get = { get(name: string): string | null };

const num = (v: string | null) => {
  const n = Number(v);
  return v && Number.isFinite(n) && n > 0 ? Math.round(n) : null;
};

export function parseParams(sp: Get): BrowseParams {
  const cat = sp.get("cat");
  const sort = sp.get("sort");
  return {
    q: sp.get("q") ?? "",
    cat: CATEGORIES.some((c) => c.id === cat) ? (cat as DishCategory) : null,
    max: num(sp.get("max")),
    budget: num(sp.get("budget")),
    open: sp.get("open") === "1",
    // "popular" is also what old "View all" links ask for.
    sort: sort === "cheapest" || sort === "nearest" ? sort : "popular",
    area: sp.get("area") && getArea(sp.get("area")) ? sp.get("area") : null,
    tab: sp.get("tab") === "kitchens" ? "kitchens" : "meals",
  };
}

/** Query string for the params, leaving out anything that is at its default. */
export function toQuery(p: BrowseParams): string {
  const out = new URLSearchParams();
  if (p.q) out.set("q", p.q);
  if (p.cat) out.set("cat", p.cat);
  if (p.max) out.set("max", String(p.max));
  if (p.budget) out.set("budget", String(p.budget));
  if (p.open) out.set("open", "1");
  if (p.sort !== "popular") out.set("sort", p.sort);
  if (p.area) out.set("area", p.area);
  if (p.tab !== "meals") out.set("tab", p.tab);
  const s = out.toString();
  return s ? `?${s}` : "";
}

/** Filters that narrow results (not the search words, category or tab). */
export const filterCount = (p: BrowseParams) => [p.max, p.budget, p.open, p.area, p.sort !== "popular"].filter(Boolean).length;

const words = (q: string) => q.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
const catLabel = (id: DishCategory) => CATEGORIES.find((c) => c.id === id)?.label ?? id;

/** Every search word must appear somewhere in the dish name, kitchen, area or category. */
const dishMatches = (d: Dish, ws: string[]) => {
  if (ws.length === 0) return true;
  const hay = `${d.name} ${d.vendorName} ${d.areaName} ${catLabel(d.category)}`.toLowerCase();
  return ws.every((w) => hay.includes(w));
};

const availableFirst = (a: Dish, b: Dish) => Number(b.available) - Number(a.available);

export function searchDishes(dishes: Dish[], p: BrowseParams): Dish[] {
  const ws = words(p.q);
  const areaName = p.area ? getArea(p.area)?.name : undefined;
  return dishes
    .filter((d) => {
      // Like Home, drinks only show up when asked for (category or search words).
      if (!p.cat && ws.length === 0 && d.category === "drinks") return false;
      if (p.cat && d.category !== p.cat) return false;
      if (p.max && d.price > p.max) return false;
      if (p.budget && dishTotal(d) > p.budget) return false;
      if (p.open && !d.vendorOpen) return false;
      if (areaName && d.areaName !== areaName) return false;
      return dishMatches(d, ws);
    })
    .sort((a, b) => {
      if (p.sort === "cheapest") return availableFirst(a, b) || dishTotal(a) - dishTotal(b);
      if (p.sort === "nearest") return availableFirst(a, b) || (a.distanceKm ?? 99) - (b.distanceKm ?? 99) || b.popularity - a.popularity;
      return availableFirst(a, b) || b.popularity - a.popularity;
    });
}

export function searchVendors(vendors: VendorWithDistance[], dishes: Dish[], p: BrowseParams): VendorWithDistance[] {
  const ws = words(p.q);
  const areaName = p.area ? getArea(p.area)?.name : undefined;
  return vendors
    .filter((v) => {
      if (p.open && !v.isOpen) return false;
      if (areaName && v.areaName !== areaName) return false;
      const mine = dishes.filter((d) => d.vendorId === v.id);
      if (p.cat && !mine.some((d) => d.category === p.cat)) return false;
      if (p.max && !mine.some((d) => d.price <= p.max!)) return false;
      if (p.budget && !mine.some((d) => dishTotal(d) <= p.budget!)) return false;
      if (ws.length === 0) return true;
      const own = `${v.name} ${v.areaName}`.toLowerCase();
      // A kitchen matches by its own name or by anything it sells.
      return ws.every((w) => own.includes(w)) || mine.some((d) => dishMatches(d, ws));
    })
    .sort((a, b) => {
      if (p.sort === "cheapest") return a.fromPrice - b.fromPrice;
      if (p.sort === "nearest") return (a.distanceKm ?? 99) - (b.distanceKm ?? 99);
      return Number(b.isOpen) - Number(a.isOpen) || b.ratingCount - a.ratingCount;
    });
}

/** Most recent first, no repeats, at most six. Stored as JSON text. */
export function addRecent(raw: string | null, term: string): string {
  const t = term.trim();
  let list: string[] = [];
  try {
    list = JSON.parse(raw ?? "[]");
  } catch {}
  return JSON.stringify([t, ...list.filter((x) => x.toLowerCase() !== t.toLowerCase())].slice(0, 6));
}

export function readRecent(raw: string | null): string[] {
  try {
    const v = JSON.parse(raw ?? "[]");
    return Array.isArray(v) ? v.filter((x) => typeof x === "string") : [];
  } catch {
    return [];
  }
}

export const POPULAR_SEARCHES = ["Jollof", "Amala", "Suya", "Abacha", "Indomie", "Akara"];
