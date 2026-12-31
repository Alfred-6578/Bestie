"use client";

import Link from "next/link";
import { useState } from "react";
import { BedDouble, Clapperboard, Gift, ShoppingBasket, User, UtensilsCrossed } from "lucide-react";
import { Reveal } from "./Reveal";

const AMOUNTS = [2000, 5000, 10000, 20000];
const naira = (n: number) => `₦${n.toLocaleString("en-NG")}`;

/**
 * Coupons: bought credit you keep or gift. A small picker (amount + who it is for) drives the coupon
 * so the section is something to use, not something to read. Amounts are placeholders until payments are live.
 */
export function CouponSection() {
  const [amount, setAmount] = useState(5000);
  const [gift, setGift] = useState(false);
  const [name, setName] = useState("");
  const who = gift ? name.trim() || "a friend" : "you";

  return (
    <section id="coupons" className="scroll-mt-20 overflow-x-clip bg-bz-mint py-16 md:py-24">
      <div className="mx-auto grid max-w-[120rem] items-center gap-12 px-[clamp(1rem,4vw,3.75rem)] lg:grid-cols-[1fr_1.05fr] lg:gap-16">
        <Reveal>
          <p className="text-sm font-bold tracking-widest text-bz-deep uppercase">Coupons</p>
          <h2 className="font-display mt-3 text-4xl leading-[1.02] font-extrabold tracking-[-0.02em] text-balance text-bz-ink sm:text-5xl lg:text-6xl">
            Treat someone. Or future you.
          </h2>
          <p className="mt-5 max-w-lg text-lg leading-relaxed text-bz-ink/80">
            Buy a Bestyy coupon now and spend it on food, groceries, stays or cinema whenever you like. Send it to a friend, or keep it for a day you can&apos;t be bothered to cook.
          </p>

          <fieldset className="mt-8">
            <legend className="text-sm font-bold text-bz-ink">Pick an amount</legend>
            <div className="mt-3 flex flex-wrap gap-2">
              {AMOUNTS.map((a) => (
                <button
                  key={a}
                  type="button"
                  aria-pressed={amount === a}
                  onClick={() => setAmount(a)}
                  className={`h-12 rounded-full border-2 px-5 text-base font-bold tabular-nums transition-transform duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bz-deep active:scale-[0.96] ${
                    amount === a ? "border-bz-deep bg-bz-deep text-white" : "border-bz-deep/30 bg-white text-bz-ink"
                  }`}
                >
                  {naira(a)}
                </button>
              ))}
            </div>
          </fieldset>

          <fieldset className="mt-6">
            <legend className="text-sm font-bold text-bz-ink">Who is it for?</legend>
            <div className="mt-3 inline-flex rounded-full bg-white p-1 ring-1 ring-bz-deep/20">
              {[
                { id: false, label: "Me", Icon: User },
                { id: true, label: "A friend", Icon: Gift },
              ].map(({ id, label, Icon }) => (
                <button
                  key={label}
                  type="button"
                  aria-pressed={gift === id}
                  onClick={() => setGift(id)}
                  className={`inline-flex h-10 items-center gap-2 rounded-full px-5 text-sm font-bold transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-bz-deep ${
                    gift === id ? "bg-bz-deep text-white" : "text-bz-ink"
                  }`}
                >
                  <Icon aria-hidden className="size-4" />
                  {label}
                </button>
              ))}
            </div>
            <div className={`grid transition-[grid-template-rows] duration-300 ease-out motion-reduce:transition-none ${gift ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
              <div className="overflow-hidden">
                <label className="mt-4 block max-w-xs" inert={!gift}>
                  <span className="sr-only">Their name</span>
                  <input
                    value={name}
                    onChange={(e) => setName(e.target.value.slice(0, 18))}
                    placeholder="Their first name"
                    className="h-12 w-full rounded-xl border-2 border-bz-deep/30 bg-white px-4 text-base text-bz-ink placeholder:text-bz-ink/60 focus:border-bz-deep focus:outline-none"
                  />
                </label>
              </div>
            </div>
          </fieldset>

          <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3">
            <Link
              href="/home"
              className="inline-flex h-13 items-center rounded-md bg-bz-deep px-7 text-base font-bold text-white transition-transform duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bz-deep active:scale-[0.97]"
            >
              Buy a {naira(amount)} coupon
            </Link>
          </div>
        </Reveal>

        {/* The coupon. A dark one sits behind it for depth. Static: it only changes when the picker does. */}
        <Reveal delay={150}>
          <div className="relative mx-auto w-full max-w-xl lg:max-w-none">
            <div aria-hidden className="absolute inset-x-6 top-5 h-40 rotate-[4deg] rounded-3xl bg-bz-ink sm:h-52 lg:h-60" />
            <div
              className="relative flex h-40 -rotate-[3deg] items-stretch sm:h-52 lg:h-60"
              role="img"
              aria-label={`A Bestyy coupon worth ${naira(amount)} for ${who}`}
            >
              <div className="flex min-w-0 flex-1 flex-col justify-between rounded-l-3xl bg-bz-core p-5 text-bz-ink sm:p-7">
                <span className="text-xs font-bold tracking-widest uppercase sm:text-sm">Bestyy coupon</span>
                <span key={amount} className="font-display text-5xl leading-none font-extrabold tabular-nums [animation:rise_.4s_ease-out_both] sm:text-7xl lg:text-8xl">
                  {naira(amount)}
                </span>
                <span className="truncate text-sm font-semibold sm:text-base">For {who}</span>
              </div>
              <div className="relative flex w-20 flex-col items-center justify-center gap-3 rounded-r-3xl border-l-2 border-dashed border-bz-ink bg-bz-core text-bz-ink sm:w-28 sm:gap-4">
                <span aria-hidden className="absolute -top-3 -left-[13px] size-6 rounded-full bg-bz-mint" />
                <span aria-hidden className="absolute -bottom-3 -left-[13px] size-6 rounded-full bg-bz-mint" />
                <UtensilsCrossed aria-hidden className="size-5 sm:size-6" />
                <ShoppingBasket aria-hidden className="size-5 sm:size-6" />
                <BedDouble aria-hidden className="size-5 sm:size-6" />
                <Clapperboard aria-hidden className="size-5 sm:size-6" />
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
