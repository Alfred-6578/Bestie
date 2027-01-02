import {
  BedDouble,
  Clapperboard,
  CookingPot,
  Hotel,
  House,
  KeyRound,
  Laptop,
  Moon,
  Pill,
  Popcorn,
  ShoppingBasket,
  Shirt,
  Smartphone,
  Ticket,
  Utensils,
  Baby,
  Building2,
  Tent,
  type LucideIcon,
} from "lucide-react";

/** The four things Bestyy handles. Eat is the original food app; the rest follow the same budget-first idea. */
export type Vertical = "eat" | "shop" | "stay" | "watch";
export const VERTICAL_IDS: Vertical[] = ["eat", "shop", "stay", "watch"];

export type VerticalCategory = { id: string; label: string; icon: LucideIcon };

export type VerticalConfig = {
  id: Vertical;
  label: string;
  icon: LucideIcon;
  /** Hero heading. */
  heading: string;
  min: number;
  max: number;
  quick: number[];
  /** Faded example shown in the empty amount field. */
  placeholder: string;
  /** "14 meals fit": singular and plural noun for what fits the budget. */
  fitOne: string;
  fitMany: string;
  /** Hero helper under the amount when it fits: "· delivery included" etc. */
  fitNote: string;
  cta: string;
  /** Shelf titles on Home. */
  popularTitle: string;
  /** The category row under the hero (Eat uses its own photo cut-outs, so its list lives in mock/queries). */
  categories: VerticalCategory[];
};

export const VERTICALS: Record<Vertical, VerticalConfig> = {
  eat: {
    id: "eat",
    label: "Eat",
    icon: Utensils,
    heading: "Set your food budget",
    min: 300,
    max: 100000,
    quick: [1500, 3000, 5000],
    placeholder: "3,000",
    fitOne: "meal fits",
    fitMany: "meals fit",
    fitNote: "delivery included",
    cta: "Ask Bestyy what to eat",
    popularTitle: "Popular in Enugu",
    categories: [],
  },
  shop: {
    id: "shop",
    label: "Shop",
    icon: ShoppingBasket,
    heading: "Set your shopping budget",
    min: 500,
    max: 2000000,
    quick: [5000, 15000, 50000],
    placeholder: "15,000",
    fitOne: "item fits",
    fitMany: "items fit",
    fitNote: "delivery included",
    cta: "Ask Bestyy what to buy",
    popularTitle: "Popular to shop",
    categories: [
      { id: "groceries", label: "Groceries", icon: ShoppingBasket },
      { id: "electronics", label: "Electronics", icon: Smartphone },
      { id: "pharmacy", label: "Pharmacy", icon: Pill },
      { id: "fashion", label: "Fashion", icon: Shirt },
      { id: "home", label: "Home", icon: CookingPot },
    ],
  },
  stay: {
    id: "stay",
    label: "Stay",
    icon: BedDouble,
    heading: "Set your budget per night",
    min: 5000,
    max: 2000000,
    quick: [20000, 50000, 100000],
    placeholder: "50,000",
    fitOne: "place fits",
    fitMany: "places fit",
    fitNote: "per night",
    cta: "Ask Bestyy where to stay",
    popularTitle: "Popular stays",
    categories: [
      { id: "shortlets", label: "Shortlets", icon: KeyRound },
      { id: "hotels", label: "Hotels", icon: Hotel },
      { id: "apartments", label: "Apartments", icon: Building2 },
      { id: "guesthouses", label: "Guest houses", icon: House },
      { id: "resorts", label: "Resorts", icon: Tent },
    ],
  },
  watch: {
    id: "watch",
    label: "Watch",
    icon: Clapperboard,
    heading: "Set your movie budget",
    min: 500,
    max: 200000,
    quick: [3000, 5000, 10000],
    placeholder: "5,000",
    fitOne: "show fits",
    fitMany: "shows fit",
    fitNote: "per ticket",
    cta: "Ask Bestyy what to watch",
    popularTitle: "Popular shows",
    categories: [
      { id: "now", label: "Now showing", icon: Clapperboard },
      { id: "tonight", label: "Tonight", icon: Moon },
      { id: "family", label: "Family", icon: Baby },
      { id: "vip", label: "VIP", icon: Popcorn },
      { id: "events", label: "Events", icon: Ticket },
    ],
  },
};

export const isVertical = (v: string | null | undefined): v is Vertical =>
  !!v && v in VERTICALS;

/** Icon used on a listing tile when it has no photo yet. */
export const TILE_ICON: Record<string, LucideIcon> = {
  groceries: ShoppingBasket,
  electronics: Laptop,
  pharmacy: Pill,
  fashion: Shirt,
  home: CookingPot,
  shortlets: KeyRound,
  hotels: Hotel,
  apartments: Building2,
  guesthouses: House,
  resorts: Tent,
  now: Clapperboard,
  tonight: Moon,
  family: Baby,
  vip: Popcorn,
  events: Ticket,
};
