# Bestyy UI decisions

Running log of agreed UI decisions. Update this when a decision changes.

## Scope
- Web app (Next.js). No WhatsApp bot for now.
- Frontend only for now; all data is mock data until the backend exists.
- Test city: **Enugu**.
- Payments are in scope (UI only for now).
- Fulfillment: **delivery** (partner delivery, fee shown up front) plus pickup as an option.
- Fully responsive: mobile-first, with a proper desktop layout (not just a centred phone column).

## Art direction: FULLY GREEN (current, chosen 2026-12-31; supersedes Warm below)

The app matches the landing page. No cream, no orange, no gradients.
- **Colours:** deep green `bz-deep #006b5d` for buttons (white text 6.4:1), `bz-ink #06302a` for text, `bz-aqua #23c7b2` for badges and highlights (ink text on it), mint surfaces. Tokens were remapped in globals.css so old names still work: `cream-100 #f3fbf8` (page), `cream-200 #ddf2ec` (borders, tiles), `ink`, `ink-muted #44625c` (5.1:1 or better on every surface), and the `accent-*` scale is now aqua/green (accent-500 aqua, accent-800 deep green). Shadows are green-tinted.
- **Type:** headings use Bricolage Grotesque (`font-display`); body stays Plus Jakarta Sans (it has the naira sign).
- **Buttons:** flat deep green, press scale only, hover never changes the fill.
- **Status:** steps 1 to 3 done (buttons and headings, hero, colours). Step 4 (section rhythm on home) and restyling other pages' headings are still to do. Illustrations in `components/illustrations/palette.ts` still use warm food colours on purpose.
- The Warm notes below are kept as history; where they say orange or cream, read the colours above.

## Art direction: WARM (current, chosen 2026-12-01)
Inspired by a food-app reference the user shared (layout and feel only, no third-party branding). Replaces "Ledger" and "Ledger hybrid" below, which are kept only as history. **Where anything below conflicts with this section, this section wins.**

- **Look:** cream background (cream-100 #fff6ec), white cards with soft warm shadows, real food photos everywhere, warm ink text (#2a211b) and warm grey meta (#6b5d52).
- **Orange buttons (user decision):** bright accent-500 (#ff7a1a) like the reference, with soft white text (cream-100 #fff6ec). Contrast is ~2.4:1, below WCAG 4.5:1; the user accepted this knowingly. Passing fallback if needed: accent-600 (#c94a0c) with white, 4.7:1.
- **Hover:** never changes a button's or item's background. Feedback = press scale, focus outline, text colour (and card shadows).
- **Colour roles:** teal (primary-600) = things you tap (quick-add +, active tab, links, Sign in). Jollof orange (accent-500) = things that sell (badges, promo, "Ask Bestyy" hero button, budget tag). Prices are ink.
- **Radius: scale "S" (re-chosen 2026-12-01):** tag 4 · media 4 (photos inset in cards) · button 6 (all text buttons and budget chips) · control 6 (inputs, icon buttons) · card 8 · box 10 (hero, promo) · sheet 12. Circles only for logo, avatars, category photos and the + quick-add. (Bigger warm radii and pills were tried and dropped.)
- **Shadows:** `shadow-card` and `shadow-float` (warm-tinted). No gradients or glows.
- **Home (mobile):** "Deliver to <area>" header + basket with count · search + filters · budget hero (deep teal, style-C jollof illustration bleeding off the top-right corner, "Today you're spending ₦X" where the amount itself is a typeable input, quick chips ₦1.5k/₦3k/₦5k, orange "Ask Bestyy what to eat") · round category photos · "Fits your ₦X" shelf · Popular in Enugu · first-order promo (phones/tablets; below Popular; orange card with the same meal-combo cut-out as the sidebar, replacing the dodo photo) · Under ₦2,000 (no budget) · Open now (vendor cards with cover photos) · fixed white tab bar attached to the bottom edge (thin top border; floating version rejected), icons + labels.
- **Home (desktop):** full-width budget hero (the first-order promo moved into the sidebar on lg+; tablets and phones still show it inline under the first shelf), category photos, one 4-card row per shelf, 3 vendor cards.
- **Home icon:** custom house; filled when active, outline when not (sidebar and mobile tabs). Other nav icons stay outline.
- **Desktop sidebar (2026-12-01):** flat white panel attached to the left edge, full height, thin cream-200 right border, no shadow (the floating rounded version was tried and rejected). Logo, nav (Home, Browse, Ask Bestyy, Orders), first-order promo card at the bottom (lg+ only): 16px padding; [“₦500 off your first meal” + “Min. order ₦1,500”] grouped 4px apart → 12px → “Use code BESTYY500” (dashed chip, tap to copy; MOCK code/terms) → 16px → centred meal-combo cut-out (takeaway pack of jollof, chicken and dodo with a bottle of zobo; Flow photo, background removed, no shadow, 150px wide; `public/promo/combo.webp`; replaced the round jollof photo 2026-12-01) → 16px → full-width “Order now →” button. Every text line fits on one line. Sign in is in the top bar, not the sidebar. 240px with labels on lg+; 76px icon rail on md–lg that expands over the content on hover/focus (shadow only while expanded). No "Recent chats" until chat exists.
- **Desktop top bar:** "Deliver to <area>" + wide search + basket + Sign in (becomes the account avatar → Profile after auth). Logo and nav links are in the sidebar. Mobile unchanged.
- **Dish card (reworked 2026-12-01):** photo sized by ratio (10:9 phones ≈146px, 4:3 md+ ≈195px; box clips so tall photos can't stretch it). On the photo: "Bestseller" (top-left) and the balance tag (bottom-left). Text, smaller on phones (name 13.5px, meta 11.5px, price 16px; md+ 14.5/12/17): name (2 lines) · vendor (1 line) · ★ rating · distance (or area before one is picked) · ETA or "Pickup" · price with the delivery fee under it ("+₦400 delivery" / "Free delivery" / "Pickup only"). Hover: shadow deepens (shadow-float) and pointer cursor, same as vendor cards; background never changes (the card tap opens dish details once that screen exists). Quick-add + (34px look, 44px tap area) becomes a compact teal − qty + stepper; − at 1 removes it.
  - **Budget maths include delivery:** "₦X left / ₦X over" and the "Fits your ₦X" shelf use price + delivery fee (`dishTotal` in src/lib/pricing.ts). "Under ₦2,000" stays price-based because its title says price.
  - **One Bestseller per row:** only the most popular available dish in each shelf, and only if popularity ≥ 90 (`bestsellerId`). The light "Popular" badge is gone (it was on most cards, so it meant nothing).
  - **"40m ago" removed** from the card (nobody could tell it meant "price last confirmed"); that trust signal moves to the dish details screen.
  - **No photo:** the dish's category cut-out on cream instead of a flat tan box.
  - Card tap opens the dish details sheet (below).
- **Dish details (2026-12-01):** bottom sheet on phones, centred 512px modal on md+ (one native `<dialog>` mounted once in the customer layout via `DishDetailsProvider`; `useDishDetails().openDish(dish)`). The whole card opens it through one real button on the dish name stretched over the card (`after:absolute after:inset-0`), so it works by keyboard and screen reader; the + / stepper sit above it (z-10) and still work alone. The sheet's "media" mode runs a 4:3 photo edge to edge with a floating white round close button. Content: name + price; vendor row (initials avatar, name, verified tick, ★ rating (count) · distance/area; whole row links to the kitchen page, chevron only); **"what you'll pay"** card (Dish ×qty, Delivery / Free / Pickup only, Total, then the BudgetMeter when a budget is set, else "Set a budget on Home…"); good-to-know list (delivery time, open/closing soon/closed, "Price confirmed by the kitchen 40m ago", the trust signal that left the cards). Footer: "Add to basket · ₦X" → once added, a − qty + stepper plus "Done · ₦total" (closes). Disabled button texts: "Sold out today" / "Closed right now". Esc and backdrop close.
  - **Budget is now shared** (`BudgetProvider`/`useBudget`, in the customer layout) instead of local to Home, so the sheet (and later the basket and chat) read the same number.
  - **Scroll lock:** while any sheet/modal is open the page behind can't scroll (CSS `html:has(dialog.sheet[open]) { overflow: hidden }`, `scrollbar-gutter: stable` so the page doesn't shift sideways, `overscroll-behavior: contain` inside the sheet). It releases itself however the dialog closes. **Touch devices additionally pin the body** (`position: fixed; top: -scrollY`, restored on close, in BottomSheet), because iOS Safari ignores `overflow: hidden` on the page and the CSS-only lock still let the page scroll behind the sheet (user report). Desktop keeps the CSS-only lock.
  - **Closed vs sold out:** dishes carry `vendorOpen`; a closed kitchen's dishes say "Closed now" (card) / "Closed right now" (sheet), not "Sold out today".
  - **Not yet:** extras (extra meat, a drink). The basket can't store options, and selectable extras that never reach it would mislead. They come with the basket screen. Vendor page `/vendors/[id]` doesn't exist yet.
- **Vendor card ("Open now", reworked 2026-12-01):** 2:1 cover on phones, 9:4 on md+ (box clips; was a 96px strip, then 16:9; user asked smaller twice), initials avatar (primary-900, white ring) overlapping the cover's bottom-left as the vendor's identity until real logos exist, name + visible teal verified tick (was screen-reader only), then ★ rating (count) · distance (or area) · ETA; "from ₦X · +₦Y delivery" / "Pickup only"; last line = with a budget "N meals under ₦X" (teal, meals at that vendor whose price + delivery fit, not category-filtered) or "Nothing under ₦X" (muted), without a budget a quiet "Open till 7pm". **Closing soon:** orange "Closes in X min" tag on the cover when ≤60 min remain (client clock, useNow), replacing the green "Open till" on every card. Mock vendors now have `opensAt`/`closesAt` ("HH:MM") instead of a free-text hours string; `isOpen` is still a static mock flag.
- **No invented deals:** "Save X%" badges only when real deal data exists.
- **Kept from earlier decisions:** budget-first (faded placeholder + "Pick a budget" when none), "₦X left" on every card, plain English, no slogans/greetings, no sparkles, no trust strip or "How it works".
- **Photos:** Wikimedia Commons mock photos in `public/mock/photos` (CC BY-SA 4.0 needs credit; the public /credits page was removed on request, so credits live in `docs/photo-credits.md`. Replace these photos or restore credits before launch). Dishes without a matching photo show a warm placeholder tone. Replace with vendor photos before launch.
- **Checkout (2026-12-03), UI with MOCK auth and payment:** `/checkout`, reached from the basket's Continue. Phone = one column + the same fixed total bar; lg+ = forms left, sticky "What you'll pay" right (shares one hook, `useBasketSummary`, with the basket page so totals always agree). Sections: **Delivery details** (only if some kitchen is on delivery: "Delivering to {area}" with Change/Choose opening the area picker, required street/house/landmark, optional rider note, per-kitchen ETAs; both fields are remembered on the device), **Pickup** (kitchens being collected from + their area), **Contact** (a line: signed in → "Order updates go to 0803 123 4567"; signed out → "You'll sign in with your phone number when you place the order. Your basket is kept." No separate phone field), **Pay with** (Card / Bank transfer radio cards, default Card), summary with "No hidden fees. This is everything you'll be charged." and the budget bar. "Place order · ₦X": validates first (errors only after a tap, focus jumps to the first one; area and street required for delivery), then **signs in if needed**, then payment. A blocked basket (closed kitchen / sold-out dish) turns the button into "Fix your basket first" → /basket. Empty basket: "Nothing to check out".
  - **Sign-in sheet (mock):** Nigerian phone (+234 prefix, accepts 0803…, 803…, +234…), "Send code", then a 6-digit code (auto-submits on the 6th digit, resend after 30s, Change number). Any 6 digits work ("Demo mode" line). Saved as `bestie.phone`. After sign-in checkout continues on its own. The top bar still says "Sign in" (no avatar yet).
  - **Payment sheet (mock):** Card → "Confirming your card payment…" (2.2s) → success. Bank transfer → account details (mock Wema Bank / Bestyy Payments / 0123456789, amount, copy button, "I've sent the money") → processing → success. **Cannot be dismissed while processing** (no Esc/backdrop/close, so nobody double-pays). Success: green tick, "Order placed", BST-#### · ₦X paid, per-kitchen line ("Delivery in about 25 min" / "Ready for pickup soon"), Track order (→ /orders, still a placeholder) and Back to Home; the basket and promo are cleared. **Not built:** payment failure/retry, order tracking, order list/detail, a real order number.
- **Basket (2026-12-03; grouped by kitchen, see above):** the basket at `/basket` (header/top-bar basket icon links to it). Dishes are added from one kitchen at a time; saved in this browser (localStorage `bestie.basket`: lines, per-kitchen delivery/pickup, promo) so reload and sign-in keep it. Layout: phone = one column with a budget bar on top and a fixed "₦total · left/over + Continue" bar above the tab bar; lg+ = kitchens on the left, sticky summary column (budget, promo, "What you'll pay", Continue) on the right. Each kitchen card: initials avatar, name, verified tick, "Open till 7pm" / orange-ish "Closes in X min" / "Closed right now" (with a banner), a Delivery · N min / Pickup toggle (pickup-only kitchens show a note instead), the dish lines (photo, name, ₦ each, − qty + where − becomes a bin at 1, line total), and that kitchen's delivery charge. Summary: Items, Delivery (summed over kitchens, free when picking up), Service fee (**flat ₦100, MOCK**), Discount (promo), Total. Promo field: `BESTYY500` = ₦500 off with a ₦1,500 items minimum (**MOCK**); shows "Add ₦X more to use it" under the minimum, "That code isn't valid." for others. Budget: BudgetMeter on top (it still states "₦X over budget" when over, and the phone bar shows "⚠ ₦X over"); the extra orange "That's ₦X over your budget… ask Bestyy" note in the summary was removed at the user's request (2026-12-03). Availability and prices are looked up live, not from the saved snapshot; a closed kitchen or sold-out dish blocks checkout until removed ("Remove unavailable items", disabled). "Clear basket" needs a second tap within 3 seconds. Subtitle reads "N items from {Kitchen}"; empty-state text "Add a meal and it shows up here." Empty state (reworked twice, 2026-12-03): a white card of its own, deliberately much TALLER than the suggestions row below (min-height 75dvh, i.e. 75% of the screen; user asked for this after a shorter card still looked off), holding a cream circle with a basket icon (the first version used the takeaway-pack photo, which repeated the sidebar promo image, floated small in a lot of blank space, wrapped as an orphan "here." and stacked big cards; replaced), "Your basket is empty", balanced one-line-ish subtext, Browse meals, then the standard Home `Shelf` row (scrolls sideways on phones) titled "Fits your ₦X" or "Popular right now". `/checkout` is a placeholder. **Known gap:** the dish cards' "₦X left" counts that dish's delivery as if ordered alone, so it can differ from the basket when you add several dishes from one kitchen. Extras (extra meat, a drink) are still not built.

## Illustration style: "C" — flat, no outline, soft shading (chosen 2026-12-01)
Chosen over A (flat + ink outline, Chowdeck-like) and B (monoline + teal blob, Glovo-like). Built as **SVG components**, not generated images (crisp at any size, 1–10 KB, exact brand colours, consistent across a set, editable, animatable, no "AI look"). AI image generation is only for exploring ideas; anything kept is redrawn as vector.

**Rules**
- **No outlines.** Shapes are flat fills only.
- **Palette:** only `src/components/illustrations/palette.ts`. Each material has a base + ONE darker shade.
- **Light from the top-left:** one darker shade shape per object, on its bottom-right side. No gradients, no highlights except a single soft white glint on glossy things (bottles).
- **Rounded forms:** no sharp corners; ends and joins are rounded.
- **Detail marks:** max ~6 small marks per object (rice grains, sugar specks, leaf flecks) in a lighter tint.
- **Ground:** a soft ellipse (`ground`) under every object.
- **Framing:** icons on a 64×64 artboard, object ~75% of the width, centred, resting at y≈56. Spot illustrations on 200×200.
- **Views:** vessels (bowls, pots, cups, bottles, packs) front/3⁄4 view; plates top-down.
- **Subjects stay local:** jollof, swallow, soups, puff-puff, akara/pap, zobo, takeaway packs, mama-put stalls. No burgers/pizza as brand imagery.
- **Faces:** only on empty/error states: two ink dots + one simple mouth line. Never on category icons or food.
- **Surface:** always shown on a coloured surface (cream/peach); white ware disappears on white.
- **Accessibility:** decorative (`aria-hidden`); the meaning is in the visible label or message next to it.

**Built so far (in /styleguide only; tried on Home category circles and put on hold):** category icons Rice (low jollof mound + plantain; a tall round mound read as an orange fruit), Swallow, Soups (clay pot), Snacks (puff-puff), Breakfast (pap + akara), Drinks (zobo); empty state "EmptyPlate" (sad plate, fork, spoon).
**Who makes what:** simple pieces (icons, empty states, order-status steps) built in code to these rules; complex hero scenes/characters → an illustrator in Figma/Illustrator using the same rules.

**Budget hero art (2026-12-01):** the round jollof photo was replaced by a generated style-C scene (Google Flow; hand-coded SVG backgrounds were tried and judged too subtle). Prompt asked for flat shapes, no outlines, one darker shade bottom-right, art on the right only, solid teal background. Source files were processed so the background is exactly primary-900 (#002e27, no seam) and cropped to the art: `public/illustrations/hero-jollof-corner.webp` (phones, bleeds off the top-right) and `hero-jollof-wide.webp` (md+, anchored to the top so the zobo bottle is never cut, taller than the card so the bottom bleeds off). On lg+ the hero is at least 340px tall (was ~300px; 380px tried and pulled back) with its content vertically centred. Chips stay solid so they sit cleanly over the art. Rule for future generated art: solid brand background, empty side for text, then recolour the background to the exact token.

### History: Ledger hybrid (superseded by Warm)
Ledger's discipline (giant balance number, black prices, "₦X left", plain English, no AI tells) applied to the richer previous Home structure (solid colour budget box, category tiles, side-scrolling rows of photo cards, vendor cards). Pure Ledger (all lists) was built, then rejected as too plain. Where this section conflicts with older rules below, **this section wins**.

**Signature idea: the running balance.** The budget behaves like an account balance. It is shown as one big number, and every dish, basket and checkout is expressed against it ("₦500 left", "₦2,950 of ₦3,000"). This is what makes Ledger Bestyy's own rather than a generic clean app.

### Shape
- Radius scale "S" (only these): **4px** tags · **6px** buttons, inputs, segmented controls, chips · **8px** cards, photos, category tiles · **10px** budget box and promo · **12px** top corners of bottom sheets. Tokens: `rounded-tag/-control/-media/-box/-sheet`.
- Fully round is reserved for the **logo and avatars**. No pills.
- Nested radii are concentric: inner = outer − padding (0 if the result is ≤ 0).
- Home uses **photo-led cards** in side-scrolling rows (no border or shadow; the photo carries the card) and bordered vendor cards. **Lists with 1px dividers** (DishRow/VendorRow) are for basket, chat results and search.
- No shadows for separation; spacing and dividers do that. No gradients, no glows, no decorative blobs. The budget box is **solid primary-800**.

### Type (Plus Jakarta Sans)
| Role | Size / weight | Notes |
|---|---|---|
| Budget display | 64px / 800, tracking −0.04em | ₦ sign in neutral-400; tabular numbers |
| Page title | 28px / 800, tracking −0.02em | rare |
| Section title | 17px / 800, tracking −0.01em | e.g. "13 meals fit" |
| Item name | 15px / 700 | dish and vendor names |
| Price | 17px / 800, neutral-1000 | **black, not orange**; right-aligned, tabular |
| Body | 14px / 400–600 | |
| Meta | 12.5px / 500, neutral-800 | "Mama Nkechi's · 300 m · 40m ago" |
- 800 weight only for the budget number, prices and section titles. Everything else 400–700.

### Colour use
- Background white; text neutral-1000; meta neutral-800.
- **Teal (primary-600) only for actions and active states** (buttons, links, selected tab). "₦X left" uses primary-700.
- **Prices are neutral-1000 (black).** Jollof orange is now reserved for **promos and deals only** (supersedes "accent is for prices").
- Selected segmented-control option: neutral-1000 fill, white text.
- Warning/error/success colours unchanged for states (over budget, declined, paid).

### Icons
- Only in navigation and on actions. **No icons inside metadata lines** (no shop/bike/clock prefixes).
- No ✨ sparkles or other "AI" symbols for Bestyy; it is referred to by name.

### Voice
- Plain, short English. Numbers do the talking ("13 meals fit", "₦500 left").
- No subtitles explaining what a section is. No slogans.

### Confirmed details (2026-12-01)
- **Voice: fully plain English.** No Pidgin or Igbo phrases in the UI.
- **No budget picked:** the big number shows a grey placeholder (neutral-300) styled exactly like a real amount, with "Pick a budget" underneath. It is never used as a real value (screen readers hear "No budget picked").
- **Desktop Home:** budget box (2/3) beside the promo (1/3), then category tiles, then one grid row per shelf (4 dish cards / 3 vendor cards) with "See all". Picker and Ask field capped at ~512px inside the box. (The earlier sticky two-column Ledger layout was dropped with pure Ledger.)
- Mobile shelves: dish cards 172px, vendor cards 260px, snap-scrolling aligned to the 16px margin.
- Tapping the selected budget again clears it. Category tabs filter the Home lists in place ("All" = meals; drinks only under "Drinks").
- Logo is a CSS placeholder (primary-400 circle, white "b") until the vector SVG arrives.

### Removed from Home
- Gradient + glow on the budget box (now solid), trust strip, "How Bestyy works", emoji category circles (now photo tiles), promo icon square, "Good food that fits your budget." slogan, eyebrow greeting, ✨ sparkles.

## Colour
- Tokens live in `src/app/globals.css` (primary teal 100–900, neutral 100–1000, jollof-orange accent, success/warning/error/info).
- ~~Accent (jollof orange) is for prices, tags and labels only.~~ Changed by Ledger: accent is for promos/deals only; prices are black. Anything tappable is primary.
- Body text: neutral-1000. Secondary text: neutral-800 or darker (never neutral-700 for text).

## Buttons
- Solid colours only, never gradients. ~~Gradients only for brand moments.~~ Changed by Ledger: no gradients anywhere.
- Radius 6px (Ledger).
- Primary: primary-600 bg, white bold text. Pressed: primary-700 + scale 0.98.
- Disabled: neutral-200 bg, neutral-600 text.
- Secondary: white bg, primary-600 border and text.

## Typography
- **Plus Jakarta Sans** everywhere (has the ₦ glyph and tabular numbers).
- Do not use Geist, Poppins, DM Sans, Manrope, Figtree, Outfit, Sora, Urbanist, Onest or Rubik: they have no ₦ glyph.
- Prices use tabular numbers.

## Navigation and screens
- Customer tabs: **Home · Browse · Orders · Profile**. Bestyy chat opens from Home.
- Home is the landing screen. Ledger layout: header, giant budget number, segmented budget picker (1,500 / 3,000 / 5,000 / Other), "Ask Bestyy" field, then lists. (Replaces the earlier delivery-app feed and gradient budget box.)
- Home rows: "Under ₦2,000 near you", "Order again", "Open now near you". Users with no orders see "Popular in Enugu" instead of "Order again".
- Desktop: top nav bar instead of bottom tabs; chat as a right-side panel; dish sheet becomes a centred modal; lists become 3–4 column grids.
- Sign-in (phone + OTP) is only required at checkout.

### Signed-out experience
- No separate marketing landing page: Home doubles as the landing page.
- Nobody is blocked: browsing, chat and basket all work signed out; sign-in sheet appears at checkout and the basket survives sign-in.
- Header shows "Sign in" instead of the avatar; area is chosen from the header chip (not a blocking screen). Until an area is chosen, lists are Enugu-wide.
- ~~Promise slogan, Igbo greeting, trust strip, "How Bestyy works"~~: removed by Ledger. Trust is shown through the product instead ("updated 40m ago" on every price, all-in totals).
- First-order discount banner included (amount is mock data for now).
- Orders and Profile tabs show a sign-in prompt when signed out.
- Desktop footer: Sell on Bestyy, Help, About, and area links ("Cheap food in Independence Layout") for SEO.
- **Orders and tracking (2026-12-03), all MOCK:** an order is saved in this browser (`bestie.orders`) the moment a payment succeeds (one order per kitchen paid). **Status is derived from time**, not real: delivery = Order placed → Preparing (2 min) → On the way (~55% of the kitchen's ETA) → Delivered (its full ETA); pickup = Order placed → Preparing (2 min) → Ready for pickup (15 min) → Collected (60 min). Finished orders move to Past. **`/orders`** (single centred column, 768px): signed out → "Sign in to see your orders" + Sign in; signed in with none → "No orders yet" + Browse meals; otherwise **In progress / Past orders are switchable tabs** (underlined tabs with count badges; default = In progress if any, else Past; click or Left/Right arrows; an empty tab says "Nothing in progress right now." / "No past orders yet."). **In progress** cards (richer since 2026-12-03, after a lone card looked bare: 72px food photo, kitchen, "1 × dish + 1 more", order no. · total, current status on the left with **"Arrives about 1:20pm"** (delivery) / "Ready now" / "Ready about …" (pickup) on the right, 4-segment bar with the step names underneath and the current one bold; whole card links to tracking). With 3 or fewer orders a **"Hungry again?"** shelf (budget-fitting or popular meals, the Home dish cards) sits at the very bottom of the page on phones/tablets (page at least screen-height, shelf pushed down with `mt-auto`). **On lg+ (≥1024px) it moves to a sticky right column** (user suggestion, 2026-12-03): orders column + a 320px "Hungry again?" column of compact rows (60px photo, name, kitchen, price, + that shows the count once added; tapping the row opens the dish details), up to 4 meals, always shown there whatever the number of orders; the orders page spans the full content width so "Your orders" lines up with the "Deliver to" address in the top bar (user request). The same idea (a side panel) could be reused on the basket later and **Past orders** rows (Delivered/Collected · date, items · total, **Order again**). **`/orders/[id]`**: a breadcrumb at the top ("Orders / BST-10002", Orders is the link; replaced the "< Orders" back link, user request) then a dark-teal status card ("Placed today, 12:41pm", big status, "Arriving in about 16 min (around 1:06pm)" / "Ready now at X"), timeline with ticks and times (done = real time, upcoming = ~estimate; current step announced), From + Delivering to/Collect from (address, rider note), receipt (photo, qty × name, price; items, delivery, service fee, discount, total paid, paid by card/bank transfer), **Order again** (re-adds dishes that are available now at today's prices, opens the basket) and "Need help with this order?" (→ /help, not built). Unknown id → "We can't find that order". The success sheet's Track order opens that order. **Not built:** real status/push updates, rider details/map, cancel, rate order, support chat, order history across devices.
- **Page side padding (2026-12-03):** a global bump to 40px on lg+ was tried and reverted (user: pages must not differ, so the top bar, footer and every page keep the same 24px md / 16px phone padding). Only the **Orders page body** gets 16px of extra inner padding on lg+ (its content starts at 280px while the top bar starts at 264px).
- **Wide layouts on lg+ (≥1024px), 2026-12-03 (user: align with the top bar):** Orders, the basket and order tracking all span the full content width, so their left edge matches "Deliver to" in the top bar and their right edge matches the Sign in button (measured identical at 1100, 1440 and 1920px; phones/tablets keep the narrow centred column). **Basket:** kitchen cards left; right 320px sticky column with the promo box and "Add something else" (compact meal rows, never dishes already in the basket). **Tracking:** status card, progress and places left; right 380px sticky column with the receipt and the Order again / Need help buttons (full width, stacked). **Orders:** list left, "Hungry again?" right. The compact rows are `HungryAside` (title prop, `excludeInBasket` prop).
- **Basket = one list, grouped by kitchen, checked out per kitchen (final, 2026-12-03).** History: one kitchen per basket → multi-kitchen with a single checkout → one-kitchen with a "Start a new basket?" popup → this. Adding from any kitchen just adds (no popups). `/basket` lists each kitchen as its own card: delivery/pickup toggle, its dishes, and ITS OWN order summary (items, delivery, ₦100 service fee, discount, total, budget bar) with its own **Checkout · ₦X** button → `/checkout?kitchen=<id>`. Checkout, payment and "Order placed" are for that kitchen only; after paying, only that kitchen leaves the basket and the success sheet offers "Check out your other kitchen(s)". The first-order promo (BESTYY500, min ₦1,500 of food) is applied to one order only: the first kitchen in the basket that meets the minimum; it's used up once an order with the discount is paid. A closed kitchen / sold-out dish blocks only that kitchen's Checkout. Basket page is a single centred column (max 768px). Opening `/checkout` with several kitchens and no `?kitchen=` shows "Pick a kitchen from your basket to check out.".
- Customer screens first; vendor screens (`/vendor`) designed after.

### Bestyy chat
- Header: back, Bestyy name/status, "New chat", past-chats button; area chip and budget chip always visible (tap to edit).
- Empty state: greeting + suggestion chips (₦2,000 lunch near me, Something filling ₦3k, Breakfast under ₦1,000, Cheapest swallow near me).
- User bubbles right (teal), Bestyy bubbles left (gray). Typing indicator + skeleton cards while loading.
- Options: 2–4 cards **stacked vertically** (not a carousel). Card: photo, dish, vendor · distance, price (black, per Ledger), budget fit ("₦500 left" / "₦300 over budget" warning), delivery fee · ETA · last updated, [Choose this] [Details].
- At most one clarifying question, with quick-reply chips.
- Confirm card is the explicit yes: itemised total incl. delivery + service fee, budget meter, delivery/pickup toggle, address, [Confirm & pay ₦X] [Change something], "Bestyy never orders without your OK".
- Guardrail states: over budget (warning tag), price changed (warning on confirm card), sold out (greyed + alternative suggested). No health/nutrition wording.
- **One shared basket** between chat and Browse.
- **Payment happens in a sheet inside the chat**; after success an order-status card appears in the chat with [Track order].
- **Past chats list** (not just one thread): users can return to earlier conversations.
- Desktop: chat is a ~420px right-side panel.
- Past chats screen: search, auto-generated titles (renamable), pin / rename / delete, sections Pinned · This week · Earlier; each row shows budget, outcome ("✓ Ordered ₦X" / "No order") and date. Old option cards show "Prices from <date>, tap to check today's price". Desktop: list is a dropdown inside the chat panel.

**Chat, step 1 built (2026-12-03), MOCK replies.** Where this differs from the notes above: **a full page at `/chat`** (not a 420px side panel; "Ask Bestyy" in the sidebar and the hero button go there, hero passes `?budget=`), a centred ~768px conversation column. **"Choose this" adds to the basket** (no payment sheet inside the chat; one payment flow): Bestyy replies "Added X from Y. Here's what that order comes to:" with a **confirm card** (that kitchen's items, delivery, service fee, discount, total, budget bar, **Check out · ₦X** → `/checkout?kitchen=id`, **Change something**, "Bestyy never orders without your OK. Nothing is charged until you pay."); the card reads the live basket. Header: Bestyy logo/name, "Demo mode · replies are simulated", **New chat**, tappable **area chip** (opens the area picker) and **budget chip** (sheet with ₦1.5k/3k/5k chips + typed amount + Clear). Greeting bubble always first; four starter chips until the first message. Bubbles: yours right in teal, Bestyy's left in white cards; typing dots (700–1300ms, "Bestyy is typing" for screen readers); composer sticky above the tab bar; thread auto-scrolls. **Option cards** (stacked, up to 3): 84px photo, name, kitchen · distance, price + "₦X left"/"⚠ ₦X over budget" (delivery included), delivery · time · "price checked 10m ago", **Choose this** (becomes "In basket · add another") + **Details** (dish sheet); sold-out/closed greyed and disabled. **The engine is `src/lib/chatEngine.ts`** (pure `answer()`; the screen only depends on its `Reply` shape, so a real backend replaces it): reads an amount (₦2,500 / 3k / 1,500; 300–100,000) and keywords (rice, swallow, soup, beans, noodles, grills, snacks, breakfast, drinks; cheap, filling, near me); budget defaults to the shared one; no budget → one question with ₦1.5k/3k/5k chips; "near me" without an area → "Which area are you in?" + Choose my area, then it continues by itself; follow-ups ("₦3k", "something cheaper", "something else" gives new dishes, "near me") reuse the last query, while a message with its own category is a fresh request; nothing fits → the closest option marked over budget + "Raise budget to ₦X"; the most popular match being sold out/closed is mentioned ("X is sold out today, so I left it out"); unclear input → "What are you in the mood for?" with mood chips. **Step 2 built (2026-12-03):** conversations are saved in this browser (`bestie.chats`, `src/lib/chats.ts`, max 30, pinned kept) and the latest one resumes on reload (arriving from Home with `?budget=` starts fresh). Auto title = the first message (renamable). Header: **Chats** (opens the list sheet) · **New chat**. **Chats sheet** (bottom sheet on phones, modal on desktop): search (titles and what you asked), sections **Pinned · This week · Earlier**, each row = title, budget, **"✓ Ordered ₦X" or "No order"** (worked out from the real orders placed after the chat's confirm cards, never stored), and when; a ⋯ button opens Pin/Unpin · Rename (inline) · Delete (inline "Delete this chat? Keep / Delete"); the open chat is highlighted; New chat button at the bottom. **Old option cards** (older than 30 min) get "Prices from today, 11:41am. Tap Details to check today's price." and **Choose this uses today's price and stock** (if the price moved Bestyy says "The price is now ₦X"; if it's sold out/closed it says so and offers something else). **After paying**, the confirm card turns into a live **order-status card** (ORDER PLACED, kitchen, order no. · ₦ paid, status + "Arrives about …", step bar, **Track order**). Also fixed: a just-placed order showed an empty progress bar for its first minute (the shared clock ticks per minute). **Desktop history side panel: tried and removed (2026-12-03).** Two versions were built on xl+ screens, a column of floating cards and then a flat panel attached to the main menu; the user rejected both ("still doesn't work"). Chat history is the **Chats sheet on every screen size** (bottom sheet on phones, modal on desktop), as before. Don't propose a side panel again unless the user asks. Still not built: syncing chats across devices (needs the backend), the "Details" check inside an old card beyond opening the dish sheet.

### Home behaviour (built in step 3; open to change)
- Tapping a budget chip (₦1.5k / ₦3k / ₦5k) updates Home instantly: adds a "Fits your ₦X" row and "₦X left / over" tags on every card. Tapping the selected chip again clears it.
- **Typed budget (2026-12-01, replaces the "Other" chip + sheet):** the big amount is the input (numeric keyboard, live commas with a stable cursor, 6 digits max). A small bare pencil (faded white, no box, top-aligned like a footnote mark, 44px hit area) beside it shows it's editable and hides while typing. No clear button (a boxed pencil/× felt heavy on mobile); keyboard delete and the chip toggle cover clearing. The budget applies 600ms after the last keystroke, on Done/Enter, or on tapping away, so results don't flash for partial numbers. Range ₦300–₦100,000: out of range shows "Minimum/Maximum ₦X" in light orange under the number, and leaving the field keeps the last good budget. Escape reverts. Empty: faded "₦3,000" placeholder + "Type an amount or pick one". Accessible name comes from the "Today you're spending" heading. On phones, six-digit amounts step down from 50px to 42px so they don't run into the illustration. **Line under the amount** (2026-12-01): empty → "Type an amount or pick one"; budget applied → "N meals fit · delivery included" (count of available meals in the current category that fit, price + delivery; follows the applied budget, not each keystroke); none → "Nothing fits yet · try a bit more" in light orange; out of range → "Minimum/Maximum ₦X" in light orange. Gives instant feedback on phones where the Fits shelf is below the fold, and explains the delivery maths once. **The hero never changes height** (user, 2026-12-01): the helper/range line always keeps its space (hidden, not removed, once an amount is set) and the amount row has a fixed height (63px phones / 80px md+), so picking, typing, six-digit amounts and the minimum message all keep the same height.
- "or tell Bestyy…" opens the chat, carrying the chosen budget.
- Budget rows ("Best for ₦X", "Under ₦2,000") show meals only; drinks stay in Browse.
- Before an area is chosen: cards show the vendor's area name instead of a distance, rows say "in Enugu", and a "Choose your area" prompt is shown. The chosen area is remembered on the device.
- Desktop shows one row per shelf ("See all" for the rest); mobile scrolls sideways through all of them.
- Categories (10 with All, 2026-12-02): All, Rice, Swallow, Soups, **Beans, Noodles, Grills** (new), Snacks, Breakfast, Drinks; they filter the Home shelves in place. Added because the desktop row filled only ~50% of the width with 7 small circles; a spread-out/enlarged layout (equal columns, 104px circles) was tried and rejected as "forced", so circles stay 80px and the extra categories fill the row (~87% of the width at 1440). Mock data: Indomie → Noodles, beef suya → Grills, beans & dodo → Beans, plus two new dishes each; they have no photos, so cards use the category cut-out fallback. **Cut-out images for beans/noodles/grills are still to be generated** (`public/categories/{beans,noodles,grills}.webp`); until then those circles are empty cream.
- **Category images (2026-12-01): real food, not illustrations.** Reason (user): real food is more appetising, and the first screen shouldn't be all illustration; the hero art is the one illustrated accent. Photoreal dishes generated in Flow on a plain charcoal backdrop (same 45° angle, same light), background removed with macOS Vision (subject lift), trimmed and scaled by area so every dish has equal visual weight, exported as transparent 320×320 webp in `public/categories/` (all = takeaway pack, rice = jollof plate, swallow = pounded yam + efo, soup = egusi pot, snacks = puff-puff, breakfast = akara + pap, drinks = zobo).
- **Category active state:** inactive = dish on a cream-200 circle; active = solid orange (accent-500) fill that grows from the centre (scale 50%→100% + fade, 300ms ease-out) while the dish lifts 2px and grows 5%; label goes extrabold ink. The previous one reverses. Reduced motion: instant swap. (Earlier tries: mock photo circles with an orange outline ring; style-C illustration icons; both replaced.)
- Mobile tab bar keeps icons + labels. Desktop top bar uses text links.

## Build approach
- Build the foundation first, in small reviewed steps: (1) app shell + navigation, (2) core components, (3) Home with mock Enugu data. Design each remaining screen just before building it.

### Customer screens
1. Welcome
2. Choose your area
3. Sign in (phone + OTP)
4. Home
5. Bestyy chat
6. Browse / search (dish-first)
7. Vendor page
8. Dish sheet
9. Basket (with budget meter)
10. Checkout (full breakdown, no hidden fees)
11. Payment (processing / transfer / success / failed)
12. Order placed (shareable)
13. Order tracking
14. Orders list
15. Order detail / receipt
16. Rate order (+ "was the price right?")
17. Profile
18. Help

Every screen needs loading (skeleton), empty, error and offline states.

### Vendor screens (later)
V1 Sign in / setup · V2 Today's menu · V3 Incoming orders · V4 Order history & earnings · V5 Payouts

### Vendor page (/vendors/[id])
Cover + initials avatar, name/verified, open/closing/closed tag, rating · area · ETA · delivery fee. Menu grouped by category (chips jump to sections), same DishCard and details sheet. Closed kitchens show a note and dimmed dishes. Sticky "View basket" bar shows only this kitchen's items. All mock kitchens are prerendered.

### Browse and search (/browse)
All state is in the URL (q, cat, max, budget, open, sort, area, tab), so Home's "View all" links, the footer's area links and the back button work. Meals | Kitchens toggle; category chips; Filters sheet (sort, highest price, open now); removable filter chips. Phones: sticky search row; desktop: the top bar's search is the page search (Enter from other pages goes to Browse). Recent searches kept in localStorage (`bestie.recent`). Matching is a mock (word match on names). "Fits your budget" links use `budget` (food + delivery); "Under ₦2,000" uses `max` (food only).

### Profile (/profile)
Signed out: a sign-in prompt (opens the mock sign-in sheet). Signed in: Account (phone, optional name → "Hi, Chidi"), Delivery details (area, street, rider note, shared with checkout, saved on the device), shortcut rows (orders, chats, basket with counts) and Sign out (keeps the basket). Desktop top bar: "Sign in" opens the sheet; once signed in it becomes a profile avatar.
