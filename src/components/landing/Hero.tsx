import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Bike, CalendarCheck, MapPin } from "lucide-react";
import { TicketEdge } from "./TicketEdge";

// The collage: two portrait and two square tiles, right column dropped a little so it feels staggered.
const TILES = [
  { label: "Eat", href: "/browse?type=eat", src: "/landing/eat.jpg", alt: "A Nigerian takeaway box of jollof rice, grilled chicken and plantain", ratio: "aspect-[4/5]", col: 0, delay: 0, badge: undefined },
  { label: "Shop", href: "/browse?type=shop", src: "/landing/shop.jpg", alt: "A basket and paper bag full of fresh groceries on a doorstep", ratio: "aspect-square", col: 1, delay: 120, badge: "rider" as const },
  { label: "Stay", href: "/browse?type=stay", src: "/landing/stay.jpg", alt: "A bright shortlet bedroom with a teal throw on the bed", ratio: "aspect-square", col: 0, delay: 240, badge: "stay" as const },
  { label: "Watch", href: "/browse?type=watch", src: "/landing/watch.jpg", alt: "Two friends sharing popcorn in a cinema", ratio: "aspect-[4/5]", col: 1, delay: 360, badge: undefined },
];

// Small product cards that float over two of the photos: they show what Bestyy does, not just what it sells.
function Badge({ kind }: { kind: "rider" | "stay" }) {
  if (kind === "rider")
    return (
      <div className="absolute -left-4 top-3 z-10 flex items-center gap-2.5 rounded-xl bg-white py-2 pr-3.5 pl-2 shadow-[0_10px_30px_rgb(6_48_42/0.28)] [animation:float_5s_ease-in-out_infinite] sm:-left-8 sm:top-5 sm:gap-3 sm:py-2.5 sm:pr-4 sm:pl-2.5">
        <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-bz-mint text-bz-deep sm:size-10">
          <Bike aria-hidden className="size-4 sm:size-5" />
        </span>
        <span className="leading-tight">
          <span className="block text-[10px] font-semibold text-bz-ink/70 sm:text-xs">On its way</span>
          <span className="block text-xs font-extrabold text-bz-ink sm:text-sm">Arriving in 25 min</span>
        </span>
      </div>
    );
  return (
    <div className="absolute -right-3 top-3 z-10 flex items-center gap-2.5 rounded-xl bg-white py-2 pr-3.5 pl-2 shadow-[0_10px_30px_rgb(6_48_42/0.28)] [animation:float_6s_ease-in-out_-2s_infinite] sm:-right-6 sm:top-5 sm:gap-3 sm:py-2.5 sm:pr-4 sm:pl-2.5">
      <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-bz-mint text-bz-deep sm:size-10">
        <CalendarCheck aria-hidden className="size-4 sm:size-5" />
      </span>
      <span className="leading-tight">
        <span className="block text-[10px] font-semibold text-bz-ink/70 sm:text-xs">Booking confirmed</span>
        <span className="block text-xs font-extrabold text-bz-ink sm:text-sm">2 nights, shortlet</span>
      </span>
    </div>
  );
}

function Tile({ t }: { t: (typeof TILES)[number] }) {
  return (
    <div className={`relative ${t.badge ? "z-10" : ""} [animation:rise_.7s_cubic-bezier(.2,.8,.2,1)_both]`} style={{ animationDelay: `${t.delay}ms` }}>
    <Link
      href={t.href}
      className={`group relative block ${t.ratio} overflow-hidden rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white`}
    >
      <Image
        src={t.src}
        alt={t.alt}
        fill
        priority={t.col === 0}
        sizes="(min-width: 1024px) 24vw, 45vw"
        className="object-cover transition-transform duration-700 ease-out group-hover:scale-105 motion-reduce:transition-none"
      />
      <span className="absolute bottom-3 left-3 inline-flex h-9 items-center gap-1.5 rounded-full bg-white px-4 text-sm font-bold text-bz-ink">
        {t.label}
        <ArrowRight aria-hidden className="size-4 text-bz-deep transition-transform duration-300 group-hover:translate-x-0.5" />
      </span>
    </Link>
    {t.badge && <Badge kind={t.badge} />}
    </div>
  );
}

/**
 * Hero. Deep green, white headline, one clear action (address box + Order now) and a four-photo
 * collage that shows the range: food, groceries, stays, cinema. Slides under the transparent
 * navbar so the green reaches the top edge. White on deep green is 6.4:1.
 */
export function Hero() {
  const left = TILES.filter((t) => t.col === 0);
  const right = TILES.filter((t) => t.col === 1);
  return (
    <section className="-mt-16 overflow-x-clip bg-bz-deep pt-16 md:-mt-[72px] md:pt-[72px]">
      <div className="mx-auto grid max-w-[120rem] items-center gap-10 px-[clamp(1rem,4vw,3.75rem)] pt-8 pb-14 md:pt-12 md:pb-20 lg:grid-cols-[1fr_1fr] lg:gap-16 lg:pt-12 lg:pb-24">
        <div>
          <h1 className="font-display text-[44px] leading-[0.98] font-extrabold tracking-[-0.02em] text-balance text-white sm:text-6xl xl:text-7xl">
            Let your{" "}
            <span className="relative inline-block text-bz-aqua">
              Bestyy
              <svg aria-hidden viewBox="0 0 200 14" preserveAspectRatio="none" className="absolute -bottom-1 left-0 h-[0.14em] w-full overflow-visible">
                <path d="M3 9 C 40 2, 70 13, 105 7 S 170 3, 197 8" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" pathLength="1" className="[animation:draw_.9s_ease-out_.6s_both] [stroke-dasharray:1]" />
              </svg>
            </span>{" "}
            handle it.
          </h1>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-white/90 sm:text-xl">
            Food, groceries, stays and cinema. Ordered in one place.
          </p>

          {/* One clear action. Goes to the app for now; the address is not used yet. */}
          <form action="/home" className="mt-8 flex max-w-xl items-center gap-2 rounded-2xl bg-white p-2 pl-4">
            <MapPin aria-hidden className="size-5 shrink-0 text-bz-deep" />
            <label htmlFor="hero-address" className="sr-only">
              Delivery address
            </label>
            <input
              id="hero-address"
              name="address"
              type="text"
              autoComplete="street-address"
              placeholder="Enter your address"
              className="h-12 min-w-0 flex-1 bg-transparent text-base text-bz-ink placeholder:text-bz-ink/60 focus:outline-none"
            />
            <button
              type="submit"
              className="inline-flex h-12 shrink-0 items-center rounded-xl bg-bz-deep px-5 text-base font-bold text-white transition-transform duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bz-ink active:scale-[0.97]"
            >
              Order now
            </button>
          </form>
        </div>

        <div className="grid w-full max-w-xl grid-cols-2 gap-3 justify-self-center sm:gap-4 lg:max-w-[34rem] lg:justify-self-end">
          <div className="grid content-start gap-3 sm:gap-4">
            {left.map((t) => (
              <Tile key={t.label} t={t} />
            ))}
          </div>
          <div className="grid content-start gap-3 pt-8 sm:gap-4 sm:pt-12">
            {right.map((t) => (
              <Tile key={t.label} t={t} />
            ))}
          </div>
        </div>
      </div>
      {/* Ticket perforation: the hero ends like a torn ticket stub. */}
      <TicketEdge below="#fff" />
    </section>
  );
}
