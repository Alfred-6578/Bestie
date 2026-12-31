import { Moon, ShoppingBasket, Sunrise } from "lucide-react";

/** The three stops of the "new in town" journey. All wording is PLACEHOLDER; no cities are named on purpose. */
export const TOWN_STEPS = [
  { when: "Tonight", Icon: Moon, title: "A place for your first nights", text: "Book a shortlet and drop your bags.", photo: "/landing/town-1.jpg", alt: "A woman arriving at her new flat with a suitcase and a key" },
  { when: "Tomorrow morning", Icon: Sunrise, title: "Breakfast, sorted", text: "Hot food at your door while you find your feet.", photo: "/landing/town-2.jpg", alt: "A woman having a takeaway breakfast at her dining table" },
  { when: "By afternoon", Icon: ShoppingBasket, title: "Fill the empty fridge", text: "Groceries and basics, delivered.", photo: "/landing/town-3.jpg", alt: "A woman unpacking groceries in her kitchen" },
];
