import { formatNaira } from "./format";
import { dishTotal } from "./pricing";
import type { Dish, DishCategory } from "./types";

/**
 * MOCK "brain" for the Bestie chat: no AI backend yet, so replies are built from the mock dishes.
 * It reads a budget ("₦2,500", "3k") and a few keywords, then picks dishes whose price + delivery
 * fits. A real backend replaces `answer()`; the chat screen only depends on the `Reply` shape.
 */
export type Query = { cats: DishCategory[]; cheapest: boolean; filling: boolean; near: boolean };
export type Quick = { label: string; send?: string; action?: "area" };
export type Reply = {
  text: string;
  options?: Dish[];
  quick?: Quick[];
  /** A budget found in the message (the chat applies it everywhere). */
  budget?: number;
  /** The query to remember so a follow-up ("₦3k") can finish it. */
  query?: Query;
  /** Waiting for the person to pick an area, then the chat re-runs the query. */
  needsArea?: boolean;
};

export type EngineContext = {
  budget: number | null;
  areaName?: string;
  /** Dishes with live availability (and distance when an area is chosen). */
  dishes: Dish[];
  /** The previous query in this conversation, if any. */
  last?: Query;
  /** Dish ids already shown, so "something else" gives new ones. */
  shown: string[];
};

export const MIN_BUDGET = 300;
export const MAX_BUDGET = 100_000;

const CATEGORY_WORDS: [DishCategory, RegExp][] = [
  ["rice", /\b(rice|jollof|fried rice|ofada|spaghetti)\b/i],
  ["swallow", /\b(swallow|amala|pounded|fufu|eba|semo|garri|ewedu)\b/i],
  ["soup", /\b(soups?|egusi|okro|okra|pepper soup|ogbono|onugbu|nsala|afang)\b/i],
  ["beans", /\b(beans|ewa|agoyin|moi ?moi)\b/i],
  ["noodles", /\b(noodles?|indomie)\b/i],
  ["grills", /\b(suya|grills?|grilled|barbecue|bbq)\b/i],
  ["snacks", /\b(snacks?|puff|abacha|chin ?chin|pie)\b/i],
  ["breakfast", /\b(breakfast|akara|pap|ogi|morning)\b/i],
  ["drinks", /\b(drinks?|zobo|chapman|juice|beverage)\b/i],
];

const LABEL: Record<DishCategory, string> = {
  rice: "rice",
  swallow: "swallow",
  soup: "soup",
  beans: "beans",
  noodles: "noodles",
  grills: "grills",
  snacks: "snacks",
  breakfast: "breakfast",
  drinks: "drinks",
};

/** "₦2,500", "N2500", "3k", "2,000 naira" → whole naira. Ignores tiny numbers like "2 meals". */
export function parseAmount(text: string): number | undefined {
  const re = /(?:₦|\bn(?=\d))?\s*(\d{1,3}(?:,\d{3})+|\d+(?:\.\d+)?)\s*(k|thousand)?/gi;
  for (const m of text.matchAll(re)) {
    const n = Number(m[1].replace(/,/g, ""));
    const value = m[2] ? Math.round(n * 1000) : n;
    if (value >= MIN_BUDGET && value <= MAX_BUDGET) return value;
  }
  return undefined;
}

function parseQuery(text: string): Query {
  const cats = CATEGORY_WORDS.filter(([, re]) => re.test(text)).map(([c]) => c);
  return {
    cats,
    cheapest: /\b(cheap|cheapest|lowest|affordable|least)\b/i.test(text),
    filling: /\b(filling|heavy|full|big|hungry|plenty|belle)\b/i.test(text),
    near: /\b(near|nearby|close|closest|around)\b/i.test(text),
  };
}

const describe = (q: Query) => (q.cats.length ? q.cats.map((c) => LABEL[c]).join(" or ") : "meals");

const BUDGET_CHIPS: Quick[] = [
  { label: "₦1,500", send: "₦1,500" },
  { label: "₦3,000", send: "₦3,000" },
  { label: "₦5,000", send: "₦5,000" },
];

const MOOD_CHIPS: Quick[] = [
  { label: "Rice", send: "Rice" },
  { label: "Swallow", send: "Swallow" },
  { label: "Something cheap", send: "Cheapest meal" },
  { label: "Breakfast", send: "Breakfast" },
];

/** What Bestie says to a message. Pure: same input, same reply. */
export function answer(input: string, ctx: EngineContext): Reply {
  const text = input.trim();
  const lower = text.toLowerCase();
  const amount = parseAmount(text);
  const budget = amount ?? ctx.budget ?? null;
  const parsed = parseQuery(text);

  // Small talk
  if (/^(hi|hello|hey|good (morning|afternoon|evening)|how far|wetin dey)\b/i.test(lower) && !amount && !parsed.cats.length) {
    return {
      text: "Hi! Tell me your budget and what you're craving, and I'll find food that fits, delivery included.",
      quick: budget ? MOOD_CHIPS : BUDGET_CHIPS,
    };
  }
  if (/\b(thanks|thank you|thx|nice one|great)\b/i.test(lower) && !amount && !parsed.cats.length) {
    return { text: "Anytime! Ask me again whenever you're hungry.", quick: [{ label: "Something else", send: "Show me something else" }] };
  }

  // Merge with the previous query for follow-ups ("₦3k", "something cheaper", "something else", "near me").
  // A message with its own category is a fresh request and inherits nothing. Mood flags (cheapest/filling)
  // are inherited only when the message doesn't set one itself; location ("near") carries on.
  const asksElse = /\b(else|another|different|other|change)\b/i.test(lower);
  const refines = Boolean(amount) || asksElse || parsed.near || /\b(cheaper|bigger|more)\b/i.test(lower);
  const followUp = Boolean(ctx.last) && !parsed.cats.length && refines;
  const setsMood = parsed.cheapest || parsed.filling || /\b(cheaper|bigger|more filling)\b/i.test(lower);
  const query: Query = {
    cats: parsed.cats.length ? parsed.cats : followUp ? (ctx.last?.cats ?? []) : [],
    cheapest: parsed.cheapest || /\bcheaper\b/i.test(lower) || (followUp && !setsMood && !!ctx.last?.cheapest),
    filling: parsed.filling || /\b(bigger|more filling)\b/i.test(lower) || (followUp && !setsMood && !!ctx.last?.filling),
    near: parsed.near || (followUp && !!ctx.last?.near),
  };

  // Nothing to go on: ask one question (even if a budget is already set).
  if (!amount && !parsed.cats.length && !parsed.cheapest && !parsed.filling && !parsed.near && !followUp) {
    return { text: "Happy to help. What are you in the mood for?", quick: MOOD_CHIPS, query };
  }

  // One clarifying question at a time: no budget yet.
  if (budget === null) {
    return { text: `${query.cats.length ? `Good pick: ${describe(query)}.` : "Sure."} What's your budget today? I count delivery in it.`, quick: BUDGET_CHIPS, query };
  }

  // "Near me" needs an area.
  if (query.near && !ctx.areaName) {
    return { text: "Which area are you in? Then I can put the nearest kitchens first.", quick: [{ label: "Choose my area", action: "area" }], query, budget: amount, needsArea: true };
  }

  const wantDrinks = query.cats.includes("drinks");
  const pool = ctx.dishes.filter((d) => (query.cats.length ? query.cats.includes(d.category) : wantDrinks || d.category !== "drinks"));
  const fresh = (list: Dish[]) => {
    const unseen = list.filter((d) => !ctx.shown.includes(d.id));
    // When "something else" has run out of new ones, repeat rather than say "nothing".
    return asksElse && unseen.length > 0 ? unseen : list;
  };
  const orderable = pool.filter((d) => d.available);
  const fits = fresh(orderable.filter((d) => dishTotal(d) <= budget));

  const rank = (list: Dish[]) =>
    [...list].sort((a, b) => {
      const dist = (a.distanceKm ?? 99) - (b.distanceKm ?? 99);
      if (query.cheapest) return dishTotal(a) - dishTotal(b) || dist;
      if (query.filling) return dishTotal(b) - dishTotal(a) || dist; // biggest spend that still fits
      if (query.near && ctx.areaName) return dist || b.popularity - a.popularity;
      return b.popularity - a.popularity;
    });

  const what = describe(query);
  const where = query.near && ctx.areaName ? ` near ${ctx.areaName}` : "";

  // Guardrail: if the most popular match is sold out or closed, say so (and still offer alternatives).
  const topAll = [...pool].sort((a, b) => b.popularity - a.popularity)[0];
  const sold = topAll && !topAll.available && query.cats.length > 0 ? topAll : undefined;
  const soldNote = sold ? ` ${sold.name} is ${sold.vendorOpen ? "sold out today" : "from a kitchen that's closed right now"}, so I left it out.` : "";

  if (fits.length === 0) {
    const nearest = [...orderable].sort((a, b) => dishTotal(a) - dishTotal(b))[0];
    if (!nearest) {
      return { text: `I can't find ${what} open right now. Want to try something else?`, quick: MOOD_CHIPS, query, budget: amount };
    }
    const need = dishTotal(nearest);
    return {
      text: `Nothing in ${what} fits ${formatNaira(budget)} with delivery. The closest is ${nearest.name} at ${formatNaira(need)} all-in, ${formatNaira(need - budget)} over.${soldNote}`,
      options: [nearest],
      quick: [
        { label: `Raise budget to ${formatNaira(need)}`, send: formatNaira(need) },
        { label: "Show something else", send: "Show me something else" },
      ],
      query,
      budget: amount,
    };
  }

  const options = rank(fits).slice(0, 3);
  const lead = query.cheapest ? `Here are the cheapest ${what}` : query.filling ? `These are the most filling ${what}` : `Here's what fits${query.cats.length ? ` for ${what}` : ""}`;
  return {
    text: `${lead}${where} within ${formatNaira(budget)}, delivery included.${soldNote}`,
    options,
    quick: [
      { label: "Something cheaper", send: "Something cheaper" },
      { label: "Show me something else", send: "Show me something else" },
    ],
    query,
    budget: amount,
  };
}
