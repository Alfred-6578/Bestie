import type { Dish, DishCategory } from "@/lib/types";

/** One thing the customer can pick: "Large", "Extra chicken". Price is what it adds, in naira (0 = included). */
export type Choice = { id: string; label: string; price: number };

/** A question in the sheet: "Portion" (pick one, required) or "Drinks" (pick any, optional). */
export type OptionGroup = {
  id: string;
  title: string;
  kind: "single" | "multi";
  required?: boolean;
  /** Most choices allowed in a multi group. */
  max?: number;
  hint?: string;
  choices: Choice[];
};

export type DishOptions = {
  groups: OptionGroup[];
  /** "No pepper": things the customer can ask to leave out (free). */ removables: string[];
};

/** What the customer chose: group id → choice ids, plus removed items and a note to the kitchen. */
export type Selection = {
  picks: Record<string, string[]>;
  removed: string[];
  note: string;
};

const c = (id: string, label: string, price = 0): Choice => ({
  id,
  label,
  price,
});

const protein = (choices: Choice[], required = false): OptionGroup => ({
  id: "protein",
  title: "Protein",
  kind: "single",
  required,
  hint: required ? "Pick one" : "Optional",
  choices,
});
const drinks: OptionGroup = {
  id: "drinks",
  title: "Add a drink",
  kind: "multi",
  max: 2,
  hint: "Optional",
  choices: [
    c("water", "Water", 200),
    c("soft", "Soft drink", 400),
    c("zobo", "Zobo", 500),
    c("malt", "Malt", 600),
  ],
};
const portion = (choices: Choice[]): OptionGroup => ({
  id: "portion",
  title: "Portion",
  kind: "single",
  required: true,
  hint: "Pick one",
  choices,
});

/**
 * Options for a dish. Mock: derived from its category until kitchens set their own in the vendor app.
 * The backend will send these per dish; the sheet and basket only rely on this shape.
 */
export function optionsFor(dish: Pick<Dish, "category">): DishOptions {
  const by: Record<DishCategory, DishOptions> = {
    rice: {
      groups: [
        portion([
          c("regular", "Regular"),
          c("large", "Large", 500),
          c("family", "Family pack (3)", 1500),
        ]),
        protein([
          c("chicken", "Chicken", 1200),
          c("beef", "Beef", 800),
          c("fish", "Fish", 1000),
          c("turkey", "Turkey", 1800),
        ]),
        {
          id: "sides",
          title: "Sides",
          kind: "multi",
          max: 3,
          hint: "Optional",
          choices: [
            c("plantain", "Fried plantain", 300),
            c("egg", "Boiled egg", 200),
            c("slaw", "Coleslaw", 200),
          ],
        },
        drinks,
      ],
      removables: ["Pepper", "Onions", "Tomatoes"],
    },
    swallow: {
      groups: [
        portion([c("one", "1 wrap"), c("two", "2 wraps", 400)]),
        protein([
          c("beef", "Beef", 800),
          c("fish", "Fish", 1000),
          c("goat", "Goat meat", 1200),
          c("shaki", "Shaki", 700),
        ]),
        {
          id: "extra-soup",
          title: "Extras",
          kind: "multi",
          max: 3,
          hint: "Optional",
          choices: [
            c("ponmo", "Ponmo", 300),
            c("stockfish", "Stockfish", 800),
            c("soup", "Extra soup", 500),
          ],
        },
        drinks,
      ],
      removables: ["Pepper", "Crayfish", "Palm oil (less)"],
    },
    soup: {
      groups: [
        portion([c("regular", "Regular"), c("large", "Large", 600)]),
        protein([
          c("beef", "Beef", 800),
          c("fish", "Fish", 1000),
          c("goat", "Goat meat", 1200),
        ]),
        {
          id: "swallow",
          title: "Add swallow",
          kind: "single",
          hint: "Optional",
          choices: [
            c("eba", "Eba", 400),
            c("pounded", "Pounded yam", 700),
            c("fufu", "Fufu", 500),
            c("amala", "Amala", 400),
          ],
        },
        drinks,
      ],
      removables: ["Pepper", "Crayfish"],
    },
    beans: {
      groups: [
        portion([c("regular", "Regular"), c("large", "Large", 400)]),
        protein([
          c("fish", "Fish", 1000),
          c("egg", "Egg", 200),
          c("beef", "Beef", 800),
        ]),
        {
          id: "sides",
          title: "Sides",
          kind: "multi",
          max: 2,
          hint: "Optional",
          choices: [
            c("plantain", "Fried plantain", 300),
            c("bread", "Bread", 300),
            c("pap", "Pap", 300),
          ],
        },
        drinks,
      ],
      removables: ["Pepper", "Onions", "Palm oil (less)"],
    },
    noodles: {
      groups: [
        portion([c("regular", "Regular"), c("large", "Large", 400)]),
        protein([
          c("egg", "Egg", 200),
          c("chicken", "Chicken", 1200),
          c("sausage", "Sausage", 400),
        ]),
        {
          id: "veg",
          title: "Extras",
          kind: "multi",
          max: 2,
          hint: "Optional",
          choices: [
            c("veg", "Extra vegetables", 200),
            c("cheese", "Cheese", 400),
          ],
        },
        drinks,
      ],
      removables: ["Pepper", "Onions"],
    },
    grills: {
      groups: [
        portion([c("regular", "Regular"), c("large", "Large", 800)]),
        {
          id: "spice",
          title: "Spice level",
          kind: "single",
          required: true,
          hint: "Pick one",
          choices: [
            c("mild", "Mild"),
            c("medium", "Medium"),
            c("hot", "Extra hot"),
          ],
        },
        {
          id: "sides",
          title: "Sides",
          kind: "multi",
          max: 3,
          hint: "Optional",
          choices: [
            c("plantain", "Grilled plantain", 400),
            c("salad", "Salad", 300),
            c("yaji", "Extra yaji", 100),
          ],
        },
        drinks,
      ],
      removables: ["Onions", "Pepper", "Tomatoes"],
    },
    snacks: {
      groups: [
        portion([c("one", "Single"), c("pack", "Pack of 3", 800)]),
        {
          id: "dip",
          title: "Dip",
          kind: "multi",
          max: 2,
          hint: "Optional",
          choices: [
            c("ketchup", "Ketchup", 100),
            c("pepper", "Pepper sauce", 100),
          ],
        },
        drinks,
      ],
      removables: ["Pepper"],
    },
    breakfast: {
      groups: [
        portion([c("regular", "Regular"), c("large", "Large", 400)]),
        protein([
          c("egg", "Egg", 200),
          c("sausage", "Sausage", 400),
          c("fish", "Fish", 1000),
        ]),
        {
          id: "bev",
          title: "Add a drink",
          kind: "multi",
          max: 1,
          hint: "Optional",
          choices: [
            c("tea", "Tea", 300),
            c("coffee", "Coffee", 400),
            c("juice", "Juice", 600),
          ],
        },
      ],
      removables: ["Pepper", "Onions"],
    },
    drinks: {
      groups: [
        {
          id: "size",
          title: "Size",
          kind: "single",
          required: true,
          hint: "Pick one",
          choices: [
            c("small", "Small"),
            c("medium", "Medium", 200),
            c("large", "Large", 400),
          ],
        },
        {
          id: "ice",
          title: "Ice",
          kind: "single",
          required: true,
          hint: "Pick one",
          choices: [c("ice", "With ice"), c("no-ice", "No ice")],
        },
      ],
      removables: [],
    },
  };
  return by[dish.category];
}

/** Starting selection: the first choice of every required single group (so "Regular" is ticked). */
export function defaultSelection(opts: DishOptions): Selection {
  const picks: Record<string, string[]> = {};
  for (const g of opts.groups)
    if (g.required && g.kind === "single") picks[g.id] = [g.choices[0].id];
  return { picks, removed: [], note: "" };
}

/** Extra naira the selection adds to one portion. */
export function extrasTotal(opts: DishOptions, sel: Selection): number {
  let sum = 0;
  for (const g of opts.groups)
    for (const id of sel.picks[g.id] ?? [])
      sum += g.choices.find((x) => x.id === id)?.price ?? 0;
  return sum;
}

/** Readable lines for the basket and order: ["Large", "Chicken", "No pepper", "Note: less oil"]. */
export function selectionSummary(opts: DishOptions, sel: Selection): string[] {
  const out: string[] = [];
  for (const g of opts.groups)
    for (const id of sel.picks[g.id] ?? []) {
      const ch = g.choices.find((x) => x.id === id);
      if (ch) out.push(ch.label);
    }
  for (const r of sel.removed) out.push(`No ${r.toLowerCase()}`);
  if (sel.note.trim()) out.push(`Note: ${sel.note.trim()}`);
  return out;
}

/** Whether every required group has an answer. */
export const isComplete = (opts: DishOptions, sel: Selection) =>
  opts.groups.every((g) => !g.required || (sel.picks[g.id]?.length ?? 0) > 0);

/** Same dish with the same choices is one basket line; different choices are separate lines. */
export const lineKey = (dishId: string, summary: string[]) =>
  summary.length ? `${dishId}|${summary.join("~")}` : dishId;
