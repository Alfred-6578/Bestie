import { formatNaira } from "./format";
import {
  listingTotal,
  type Listing,
  type ListingVertical,
} from "./mock/listings";
import type { Quick } from "./chatEngine";
import { VERTICALS } from "./verticals";

/**
 * MOCK "brain" for Bestyy on Shop, Stay and Watch (food has its own in chatEngine). Same idea: read a
 * budget and a few words, then pick listings that fit. A real backend replaces `answerListings()`;
 * the chat screen only depends on the `ListingReply` shape.
 */
export type ListingQuery = {
  cat: string | null;
  cheapest: boolean;
  topRated: boolean;
};
export type ListingReply = {
  text: string;
  listings?: Listing[];
  quick?: Quick[];
  budget?: number;
  query?: ListingQuery;
};
export type ListingContext = {
  vertical: ListingVertical;
  budget: number | null;
  listings: Listing[];
  last?: ListingQuery;
  shown: string[];
};

/** What the chat says and suggests. One conversation covers food, shopping, stays and shows. */
export const CHAT_COPY = {
  greeting:
    "Hi! I'm Bestyy. Tell me what you need and your budget. I can find food, things to buy, places to stay and things to watch.",
  intro:
    "Food, shopping, a place to stay or something to watch. Tell me what you need and what you can spend.",
  placeholder: "Ask for food, a stay, a movie…",
  starters: [
    { label: "₦2,000 lunch near me", icon: "eat" },
    { label: "Groceries under ₦15k", icon: "shop" },
    { label: "Shortlet under ₦40k a night", icon: "stay" },
    { label: "Movie tonight under ₦5k", icon: "watch" },
  ],
} as const;

const SYNONYMS: Record<string, RegExp> = {
  groceries:
    /\b(groceries|grocery|food ?stuff|vegetables?|tomato(es)?|provisions)\b/i,
  electronics:
    /\b(electronics?|phones?|laptops?|tv|gadgets?|headphones?|charger)\b/i,
  pharmacy: /\b(pharmacy|drugs?|medicine|vitamins?|pharmacist|health)\b/i,
  fashion: /\b(fashion|clothes|clothing|shoes|bags?|wear)\b/i,
  home: /\b(household|furniture|home items|kitchen items)\b/i,
  shortlets: /\b(shortlets?|short ?let|airbnb|1-?bed|2-?bed|apartment stay)\b/i,
  hotels: /\b(hotels?|room)\b/i,
  apartments: /\b(apartments?|flats?)\b/i,
  guesthouses: /\b(guest ?houses?|lodge)\b/i,
  resorts: /\b(resorts?|getaway|weekend away)\b/i,
  now: /\b(movies?|cinema|film|showing)\b/i,
  tonight: /\b(tonight|night out|this evening)\b/i,
  family: /\b(family|kids|children)\b/i,
  vip: /\b(vip|premium|luxury)\b/i,
  events: /\b(events?|concerts?|shows?|live|party|comedy)\b/i,
};

/** "₦15,000", "15k", "40k a night", "₦2m": whole naira within this vertical's range. */
export function parseMoney(
  text: string,
  vertical: ListingVertical,
): number | undefined {
  const { min, max } = VERTICALS[vertical];
  const re =
    /(?:₦|\bn(?=\d))?\s*(\d{1,3}(?:,\d{3})+|\d+(?:\.\d+)?)\s*(k|thousand|m|million)?\b/gi;
  for (const m of text.matchAll(re)) {
    const n = Number(m[1].replace(/,/g, ""));
    const unit = m[2]?.toLowerCase();
    const value =
      unit === "k" || unit === "thousand"
        ? Math.round(n * 1000)
        : unit === "m" || unit === "million"
          ? Math.round(n * 1_000_000)
          : n;
    if (value >= min && value <= max) return value;
  }
  return undefined;
}

const STOP = new Set([
  "under",
  "below",
  "around",
  "about",
  "near",
  "with",
  "that",
  "have",
  "some",
  "for",
  "the",
  "and",
  "night",
  "per",
  "find",
  "want",
  "need",
  "show",
  "best",
  "cheap",
  "cheapest",
  "rated",
  "something",
  "else",
  "another",
  "please",
  "budget",
  "naira",
]);

function parseQuery(text: string, vertical: ListingVertical) {
  const cats = VERTICALS[vertical].categories.filter(
    (c) =>
      SYNONYMS[c.id]?.test(text) ||
      new RegExp(`\\b${c.label.toLowerCase()}\\b`).test(text.toLowerCase()),
  );
  const words = text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 3 && !STOP.has(w) && !/^\d/.test(w));
  return {
    cat: cats[0]?.id ?? null,
    cheapest: /\b(cheap|cheapest|lowest|affordable|least)\b/i.test(text),
    topRated: /\b(best|top|rated|popular|favourite|favorite)\b/i.test(text),
    words,
  };
}

const unitWord = (v: ListingVertical) =>
  v === "stay" ? "per night" : v === "watch" ? "per ticket" : "";

/** What Bestyy says to a message on Shop, Stay or Watch. Pure: same input, same reply. */
export function answerListings(
  input: string,
  ctx: ListingContext,
): ListingReply {
  const { vertical } = ctx;
  const config = VERTICALS[vertical];
  const text = input.trim();
  const lower = text.toLowerCase();
  const amount = parseMoney(text, vertical);
  const budget = amount ?? ctx.budget ?? null;
  const parsed = parseQuery(text, vertical);
  const chips: Quick[] = config.quick.map((q) => ({
    label: formatNaira(q),
    send: formatNaira(q),
  }));
  const catChips: Quick[] = config.categories
    .slice(0, 4)
    .map((c) => ({ label: c.label, send: c.label }));

  if (
    /^(hi|hello|hey|good (morning|afternoon|evening)|how far)\b/i.test(lower) &&
    !amount &&
    !parsed.cat
  ) {
    return {
      text: CHAT_COPY.greeting,
      quick: budget ? catChips : chips,
    };
  }
  if (/\b(thanks|thank you|thx)\b/i.test(lower) && !amount && !parsed.cat) {
    return {
      text: "Anytime! Ask me again whenever you need something.",
      quick: [{ label: "Something else", send: "Show me something else" }],
    };
  }

  const asksElse = /\b(else|another|different|other|change)\b/i.test(lower);
  const refines =
    Boolean(amount) || asksElse || /\b(cheaper|more)\b/i.test(lower);
  const followUp =
    Boolean(ctx.last) && !parsed.cat && parsed.words.length === 0 && refines;
  const query: ListingQuery = {
    cat: parsed.cat ?? (followUp ? (ctx.last?.cat ?? null) : null),
    cheapest:
      parsed.cheapest ||
      /\bcheaper\b/i.test(lower) ||
      (followUp && !parsed.topRated && !!ctx.last?.cheapest),
    topRated:
      parsed.topRated || (followUp && !parsed.cheapest && !!ctx.last?.topRated),
  };

  if (
    !amount &&
    !parsed.cat &&
    !parsed.cheapest &&
    !parsed.topRated &&
    parsed.words.length === 0 &&
    !followUp
  ) {
    return {
      text: "Happy to help. What are you looking for?",
      quick: catChips,
      query,
    };
  }
  if (budget === null) {
    return {
      text: `Good choice. What's your budget${vertical === "stay" ? " per night" : ""}?`,
      quick: chips,
      query,
    };
  }

  // Candidates: available, matching the category and any words, within budget.
  let pool = ctx.listings.filter(
    (l) => l.available && (!query.cat || l.category === query.cat),
  );
  if (parsed.words.length && !followUp) {
    const hit = pool.filter((l) =>
      parsed.words.some((w) =>
        `${l.name} ${l.provider} ${l.tag ?? ""} ${l.meta}`
          .toLowerCase()
          .includes(w),
      ),
    );
    if (hit.length) pool = hit;
  }
  const fits = pool.filter((l) => listingTotal(l) <= budget);
  const sort = (a: Listing, b: Listing) =>
    query.cheapest
      ? listingTotal(a) - listingTotal(b)
      : query.topRated
        ? b.rating - a.rating
        : b.popularity - a.popularity;
  let ranked = fits.filter((l) => !ctx.shown.includes(l.id)).sort(sort);
  const repeated = ranked.length === 0 && fits.length > 0;
  if (repeated) ranked = [...fits].sort(sort);
  const picks = ranked.slice(0, 3);

  if (picks.length === 0) {
    const lowest = [...pool].sort(
      (a, b) => listingTotal(a) - listingTotal(b),
    )[0];
    return {
      text: lowest
        ? `Nothing ${formatNaira(budget)} or under${query.cat ? ` in ${config.categories.find((c) => c.id === query.cat)?.label.toLowerCase()}` : ""}. The lowest is ${formatNaira(listingTotal(lowest))}${unitWord(vertical) ? ` ${unitWord(vertical)}` : ""}. Want to raise your budget?`
        : "I couldn't find anything for that. Try another category.",
      quick: lowest
        ? [
            {
              label: `Use ${formatNaira(listingTotal(lowest))}`,
              send: formatNaira(listingTotal(lowest)),
            },
          ]
        : catChips,
      budget: amount,
      query,
    };
  }

  const lead = repeated
    ? "That's all that fits for now. Here they are again:"
    : fits.some((l) => ctx.shown.includes(l.id))
      ? "Here are some others:"
      : `Here ${picks.length === 1 ? "is 1 that fits" : `are ${picks.length} that fit`} ${formatNaira(budget)}${vertical === "stay" ? " a night" : vertical === "shop" ? ", delivery included" : ""}:`;
  return {
    text: `${lead}`,
    listings: picks,
    quick: [
      { label: "Something else", send: "Show me something else" },
      { label: "Cheaper", send: "Something cheaper" },
      { label: "Top rated", send: "Best rated" },
    ],
    budget: amount,
    query,
  };
}

const ROUTES: [ListingVertical, RegExp][] = [
  [
    "stay",
    /\b(stay|night|nights|shortlet|short ?let|airbnb|hotel|hotels|apartment|apartments|guest ?house|resort|lodge|room|book a)\b/i,
  ],
  [
    "watch",
    /\b(movie|movies|cinema|film|ticket|tickets|concert|concerts|show|shows|event|events|comedy|watch|tonight)\b/i,
  ],
  [
    "shop",
    /\b(buy|groceries|grocery|phone|phones|laptop|laptops|electronics?|pharmacy|drugs?|medicine|vitamins?|fashion|clothes|shoes|household|furniture|gadgets?|tv)\b/i,
  ],
];

/** Which non-food area a message is about, or null (food, or nothing to go on). Food stays the default. */
export function routeVertical(text: string): ListingVertical | null {
  for (const [v, re] of ROUTES) if (re.test(text)) return v;
  return null;
}
