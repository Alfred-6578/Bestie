# Bestyy frontend: backend handover

For the backend developer. Answers the 12 questions in order. Everything here was checked against the code on branch `feat/bestie-frontend`.

**One-line summary:** a finished-looking customer web app that runs entirely on mock data and browser storage. There are no API calls, no real auth and no real payments yet, so every backend contract below is still open for us to agree.

## 1. Repository

- Repo: https://github.com/Alfred-6578/Bestie.git
- **Latest implementation: `feat/bestie-frontend`.** `main` only holds the create-next-app starter commit.
- Run locally: `npm install`, then `npm run dev` (http://localhost:3000). Production check: `npx next build && npx next start`.

## 2. Tech stack

| Area | What |
| --- | --- |
| Framework | Next.js 16.4.6, App Router, `cacheComponents: true` (read `node_modules/next/dist/docs` before assuming older Next behaviour) |
| UI | React 19.3, TypeScript 5, Tailwind CSS 4.3 (tokens in `src/app/globals.css`) |
| Icons | lucide-react |
| Font | Plus Jakarta Sans via `next/font/google` |
| Other packages | none. No form, state, data-fetching or i18n library |

## 3. Project structure

```
src/app/                routes (App Router)
  (customer)/           the customer app: page.tsx (Home), browse, vendors/[id], basket,
                        checkout, orders, orders/[id], chat, profile, help, about, vendor
  styleguide/           internal component showcase
src/components/         grouped by feature: basket, browse, chat, checkout, food, home,
                        layout, orders, profile, vendor, auth, area, budget, ui (Button, Chip,
                        BottomSheet...), brand, illustrations
src/lib/                non-UI logic
  types.ts              Area, Vendor, Dish: the data shapes the UI expects
  pricing.ts            dishTotal, SERVICE_FEE, promo codes
  orders.ts             Order type + order status logic
  chats.ts, chatEngine.ts   saved chats + the mock chat "brain"
  browse.ts             search/filter/sort, driven by URL params
  mock/                 data.ts (areas, vendors, dishes), queries.ts (the "API"), photos.ts
docs/ui-decisions.md    why the UI looks and behaves as it does
```

Pages are client-heavy. Dynamic pages (`vendors/[id]`, `orders/[id]`) use `generateStaticParams` today; with a real API they should become dynamic.

## 4. API integration

**None.** No `fetch` anywhere. The UI reads through `src/lib/mock/queries.ts`: `getAreas`, `getArea`, `getDishes(areaId, now)`, `getVendors(areaId)`, `getVendor(id, areaId)`. Those are the natural seams to swap for API calls.

Currently mock:

- Areas, vendors, dishes, prices, ratings, opening hours, delivery fees (all invented, Enugu only)
- Distance (computed from lat/lng of area and vendor)
- Sign-in (accepts any 6-digit code)
- Payment (card and bank transfer both just simulate success)
- Order status (derived from time since placing, see `orderProgress` in `orders.ts`)
- Promo codes, service fee (flat N100), "popularity" score
- The Bestyy chat (`chatEngine.ts`: keyword and budget parsing, no AI)
- Search (simple word match on dish, kitchen, area, category)

Endpoints the UI will need (our proposal, not agreed):

- Areas list
- Vendors list and single vendor (with menu)
- Dishes search/list: query `q`, `cat`, `max` (food price), `budget` (food + delivery), `open`, `sort` (popular/cheapest/nearest), `area`
- Auth: request code, verify code, session, sign out
- Profile: name, delivery address, rider note
- Create order (per kitchen), get order, list orders, payment initiation and confirmation
- Promo validation
- Chat: send message, return options (see section 7)

## 5. Environment variables

None are needed today. See `.env.example` (placeholders only: API base URL and a payment public key).

## 6. Authentication

Frontend prototype only (`src/components/auth/AuthProvider.tsx`).

- Phone number (Nigerian format, `src/lib/phone.ts`) plus a 6-digit code, any code accepted.
- "Signed in" just means `bestie.phone` exists in localStorage.
- Signed-out people can browse and fill a basket. Sign-in is requested at checkout, and the basket survives it.
- No provider chosen. The UI assumes passwordless SMS/WhatsApp OTP, resend after 30 s. Tell us if you plan something else.

## 7. Data structure assumptions

Shapes are in `src/lib/types.ts` (Area, Vendor, Dish) and `src/lib/orders.ts` (Order, OrderLine). What the UI currently assumes (none of this is agreed, change anything that does not suit the backend):

- **Money is whole naira integers**, not kobo.
- **Delivery fee is per kitchen and optional.** Missing means pickup-only.
- **Budget maths** always uses price + delivery (`dishTotal`). The product idea is "what can I eat for N X, delivery included".
- A dish is `available` only if in stock **and** the kitchen is open. The UI distinguishes "sold out" from "closed", so keep both fields.
- Opening hours are "HH:MM" local Enugu time. `isOpen` is computed server-side in the real app.
- Ratings are on the vendor; dishes show their vendor's rating.
- **Location (current UI choice only, not decided):** the prototype asks the customer to pick one of 11 Enugu areas, and computes distance from that area's centre point to the vendor. No GPS, no map pin. This was a simple way to make the UI work, not an approved design. How location, distance and delivery fees work is for the backend and the business to decide (area list, GPS, map pin, or a mix). The UI can adapt.
- One basket can hold several kitchens, but **checkout and orders are per kitchen**, each with its own delivery fee and total.
- Order: lines, itemsTotal, delivery, service, discount, total, fulfilment (`delivery`/`pickup`), method (`card`/`transfer`), area, street, rider note, `etaMinutes`.
- Order statuses the UI shows: placed, preparing, on the way / ready for pickup, delivered / collected. Today they are time-derived; the real app needs real status plus timestamps.
- Dish categories (fixed list): rice, swallow, soup, beans, noodles, grills, snacks, breakfast, drinks.
- Promo: one code per order, minimum items total, fixed amount off (mock `BESTYY500`: N500 off from N1,500).
- Chat reply shape: text, up to 3 dish options, quick-reply chips, an optional budget found in the message, and a confirm card for an order. `Reply` in `chatEngine.ts` is the contract the screen depends on.
- Vendor side (the "Sell on Bestyy" link) does not exist yet.
- No database integration or assumptions beyond the above.

## 8. Feature status

| Screen | Status |
| --- | --- |
| Home (budget, shelves, categories) | Interactive on mock data |
| Browse and search (filters, sort, Meals/Kitchens, recent searches) | Interactive, state in URL |
| Vendor page | Interactive. **Wishlist heart does nothing persistent** |
| Dish popup, basket (multi-kitchen) | Interactive, saved in localStorage |
| Checkout and payment sheet | Interactive flow, **payment simulated** |
| Orders list and tracking | Interactive, **status simulated by time** |
| Ask Bestyy chat (saved chats, pin/rename/delete) | Interactive, **mock engine**, chats in localStorage |
| Profile | Interactive: name, address, rider note saved locally |
| Area picker | Interactive |
| Sign-in | **Mock** |

Not built: wishlist/favourites, real order status, reviews, notifications, vendor dashboard, rider side, admin, About and Sell-on-Bestyy pages (their footer links were removed). `/help` is a placeholder page with topics only; real support contact and policies are still needed, credits/wallet.

Accessibility and mobile-first layout were checked by hand, not with automated tests. There are no automated tests in the repo.

## 9. Assets and design

- **No Figma file.** The design was built directly in code. The reasons behind decisions are in `docs/ui-decisions.md`: colours (cream background, orange for selling, teal for tappable), radius scale, price styling.
- Colour, spacing and radius tokens: `src/app/globals.css`. Live component showcase: `/styleguide`.
- Images in `public/` (category images, hero, promo, brand logo) and `public/mock/photos` (food photos; credits in `docs/photo-credits.md` and `src/lib/mock/photos.ts`; they are CC BY-SA, so credit them or replace them before a public launch).
- `design-sources/` holds original large images (about 30 MB, tracked in git). Not needed to run the app.
- Missing images: category pictures for beans, noodles and grills.

## 10. State management

- No state library. React context providers in the customer layout: Area, Auth, Basket, Budget, DishDetails.
- Persistence is `useStoredState` (localStorage) with keys `bestie.basket`, `.orders`, `.chats`, `.phone`, `.areaId`, `.name`, `.street`, `.riderNote`, `.recent`.
- Browse filters live in the URL query string.
- Forms are plain controlled inputs, no form library.
- No data fetching or caching layer yet. We suggest TanStack Query or Next server fetching when the API exists; this is a decision to make together.
- Next 16 rule that affects integration: no `Date.now()` or `new Date()` during prerender. Use `useNow()` or `<TimeAgo>`.

## 11. Multilingual readiness

**Not ready.** All text is hardcoded English in components, with no i18n library or message files. Numbers and money already go through `Intl` with `en-NG` (`src/lib/format.ts`). Adapting it means choosing a library (for example `next-intl`), moving strings to message files and adding a locale route or setting. Tell us the planned languages, since copy length and any right-to-left need affect layouts. The chat engine's keyword matching is English-only.

## 12. Known issues and things that affect integration

- Everything is mock; field names may change once the real API exists. `types.ts` is the single place to update.
- Orders, chats, basket and profile live only in the browser. On sign-in the real app needs to merge or replace them.
- Chat saves each conversation's "ordered" status by matching orders to confirm cards, which needs a proper link (order id on the message) once chats are server-side.
- Checkout and payment show a "Prototype" notice. Remove `DemoNotice` once real payments exist.
- Footer area links use areas with no mock vendor (e.g. Asata shows an empty result).
- Wishlist is a local toggle only.
- iPhone scroll-lock for sheets is untested on a real device.
- The rename from "Bestie" to "Bestyy" is in the working tree (uncommitted at time of writing). Internal identifiers (`bestie.*` storage keys, package name) keep the old spelling.
- No automated tests and no CI.

## Handover session

Happy to do it. Suggested agenda: (1) walk the app on the Vercel link, (2) agree the data contract in section 7, (3) decide auth and payment providers, (4) agree the order of connecting screens.
