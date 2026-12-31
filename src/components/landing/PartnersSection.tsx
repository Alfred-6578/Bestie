import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Bike, Check, MapPin, Store } from "lucide-react";
import { LogoMark } from "@/components/brand/Logo";
import { Reveal } from "./Reveal";

/**
 * For the supply side: kitchens/shops and riders. Each card shows a mock of what that partner sees
 * (an incoming order, a delivery job) instead of a feature list. Everything here is a PLACEHOLDER:
 * wording, order contents, distances and the two links (no sign-up routes yet). No earnings or fee claims on purpose.
 */

function OrderMock() {
  return (
    <div aria-hidden className="w-full">
      <div className="rounded-2xl bg-white p-4 shadow-[0_16px_40px_rgb(6_48_42/0.22)] [animation:float_6s_ease-in-out_infinite]">
        <div className="flex items-center gap-3">
          <LogoMark size={36} />
          <div className="min-w-0 flex-1 leading-tight">
            <p className="text-sm font-extrabold text-bz-ink">New order</p>
            <p className="truncate text-xs text-bz-ink/65">2 items · pickup in 15 min</p>
          </div>
          <span className="text-xs font-semibold text-bz-ink/60">now</span>
        </div>
        <p className="mt-3 border-t border-bz-ink/10 pt-3 text-sm text-bz-ink">2× Jollof rice and chicken, 1× Zobo</p>
        <div className="mt-4 grid grid-cols-2 gap-2 text-sm font-bold">
          <span className="flex h-10 items-center justify-center rounded-lg border-2 border-bz-deep/25 text-bz-ink">Decline</span>
          <span className="flex h-10 items-center justify-center rounded-lg bg-bz-deep text-white">Accept</span>
        </div>
      </div>
    </div>
  );
}

function JobMock() {
  return (
    <div aria-hidden className="w-full">
      <div className="rounded-2xl bg-white p-4 shadow-[0_16px_40px_rgb(6_48_42/0.22)] [animation:float_6s_ease-in-out_infinite]">
        <div className="flex gap-3">
          <div className="flex flex-col items-center pt-1">
            <span className="size-3 rounded-full border-[3px] border-bz-deep bg-white" />
            <span className="my-1 w-0 flex-1 border-l-2 border-dashed border-bz-ink/30" />
            <MapPin className="size-5 text-bz-core" />
          </div>
          <div className="flex-1 space-y-4 leading-tight">
            <div>
              <p className="text-xs text-bz-ink/60">Pick up</p>
              <p className="text-sm font-bold text-bz-ink">Mama&apos;s Kitchen · 4 min away</p>
            </div>
            <div>
              <p className="text-xs text-bz-ink/60">Drop off</p>
              <p className="text-sm font-bold text-bz-ink">2.1 km from the kitchen</p>
            </div>
          </div>
        </div>
        <span className="mt-4 flex h-10 items-center justify-center rounded-lg bg-bz-deep text-sm font-bold text-white">Accept delivery</span>
      </div>
    </div>
  );
}

const CARDS = [
  {
    id: "vendors",
    Icon: Store,
    title: "Sell on Bestyy",
    text: "Orders land on your phone. Accept, cook, hand over.",
    perks: ["You set your prices", "You set your hours"],
    cta: "Become a vendor",
    href: "#partners", // placeholder: no vendor sign-up route yet
    dark: false,
    photo: "/landing/vendor.jpg",
    alt: "A vendor packing a takeaway order in her kitchen",
    side: "left-4 sm:left-6",
    Mock: OrderMock,
  },
  {
    id: "riders",
    Icon: Bike,
    title: "Ride with Bestyy",
    text: "See the delivery first. Take it only if it suits you.",
    perks: ["You choose when to ride", "Paid for every delivery"],
    cta: "Become a rider",
    href: "#partners", // placeholder: no rider sign-up route yet
    dark: true,
    photo: "/landing/rider.jpg",
    alt: "A delivery rider checking an order on his phone",
    side: "right-4 sm:right-6",
    Mock: JobMock,
  },
];

export function PartnersSection() {
  return (
    <section id="partners" className="scroll-mt-20 bg-bz-mint py-16 md:py-24">
      <div className="mx-auto max-w-[120rem] px-[clamp(1rem,4vw,3.75rem)]">
        <Reveal>
          <div className="grid items-end gap-5 lg:grid-cols-[1.4fr_1fr] lg:gap-16">
            <div>
              <p className="text-sm font-bold tracking-widest text-bz-deep uppercase">Work with Bestyy</p>
              <h2 className="font-display mt-3 text-4xl leading-[1.02] font-extrabold tracking-[-0.02em] text-balance text-bz-ink sm:text-5xl lg:text-6xl">
                Got a kitchen, a shop or a bike? Join in.
              </h2>
            </div>
            <p className="max-w-md text-lg leading-relaxed text-bz-ink/80">Bestyy brings the customers. You keep doing what you already do well.</p>
          </div>
        </Reveal>

        <div className="mt-10 grid gap-5 md:mt-14 md:grid-cols-2 md:gap-6">
          {CARDS.map(({ id, Icon, title, text, perks, cta, href, dark, photo, alt, side, Mock }, i) => (
            <Reveal key={id} delay={i * 120}>
              <div className={`flex h-full flex-col overflow-hidden rounded-3xl ${dark ? "bg-bz-deep text-white" : "bg-white text-bz-ink"}`}>
                {/* photo, with the "what you see" card hanging over its bottom edge */}
                <div className="relative aspect-[16/10] w-full md:aspect-[16/9]">
                  <Image src={photo} alt={alt} fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover object-[50%_60%]" />
                  <div className={`absolute bottom-0 z-10 w-[min(17.5rem,78%)] md:w-[min(20.5rem,80%)] translate-y-[50%] ${side}`}>
                    <Mock />
                  </div>
                </div>

                <div className="flex flex-1 flex-col px-6 pt-24 pb-6 sm:px-8 sm:pt-24 sm:pb-7 md:pt-28 md:pb-9">
                  <div className="flex items-center gap-3">
                    <span className={`flex size-11 items-center justify-center rounded-xl ${dark ? "bg-white/15 text-white" : "bg-bz-mint text-bz-deep"}`}>
                      <Icon aria-hidden className="size-6" />
                    </span>
                    <h3 className="font-display text-3xl font-extrabold tracking-[-0.01em] sm:text-3xl">{title}</h3>
                  </div>
                  <p className={`mt-2 max-w-md text-base leading-snug sm:text-lg md:mt-3 md:leading-relaxed ${dark ? "text-white/90" : "text-bz-ink/80"}`}>{text}</p>

                  <ul className="mt-3 flex flex-wrap gap-2 md:mt-5">
                    {perks.map((p) => (
                      <li key={p} className={`flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-bold ${dark ? "bg-white/15 text-white" : "bg-bz-mint text-bz-ink"}`}>
                        <Check aria-hidden className={`size-4 ${dark ? "text-bz-aqua" : "text-bz-deep"}`} />
                        {p}
                      </li>
                    ))}
                  </ul>

                  <Link
                    href={href}
                    className={`mt-4 inline-flex h-12 md:mt-7 w-fit items-center gap-2 rounded-md px-7 text-base font-bold transition-transform duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 active:scale-[0.97] ${
                      dark ? "bg-white text-bz-ink focus-visible:outline-white" : "bg-bz-deep text-white focus-visible:outline-bz-deep"
                    }`}
                  >
                    {cta}
                    <ArrowRight aria-hidden className="size-5" />
                  </Link>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
