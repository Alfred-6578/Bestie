import { BadgeCheck, BedDouble, Bike, CheckCheck, Clapperboard, Lock, MessageCircle, ShieldCheck, ShoppingBasket, UtensilsCrossed } from "lucide-react";
import { Reveal } from "./Reveal";

/**
 * Trust. Four cards of different sizes, each with a tiny piece of the real product inside it.
 * ALL WORDING AND NUMBERS HERE ARE PLACEHOLDERS: we have no confirmed policies yet (payment
 * protection, refunds, support hours, partner checks). Replace before launch.
 */
export function TrustSection() {
  return (
    <section id="trust" className="scroll-mt-20 bg-white py-16 md:py-24">
      <div className="mx-auto max-w-[120rem] px-[clamp(1rem,4vw,3.75rem)]">
        <Reveal>
          <p className="text-sm font-bold tracking-widest text-bz-deep uppercase">Peace of mind</p>
          <h2 className="font-display mt-3 max-w-3xl text-4xl leading-[1.02] font-extrabold tracking-[-0.02em] text-balance text-bz-ink sm:text-5xl lg:text-6xl">
            Easy on the wallet. Easy on the mind.
          </h2>
        </Reveal>

        <div className="mt-12 grid gap-4 lg:grid-cols-3 lg:gap-5">
          {/* Pay securely */}
          <Reveal className="lg:col-span-2">
            <article className="flex h-full flex-col gap-8 rounded-3xl bg-bz-mint p-6 sm:p-8 md:flex-row md:items-center">
              <div className="md:w-[45%]">
                <span className="flex size-12 items-center justify-center rounded-2xl bg-bz-deep text-white">
                  <ShieldCheck aria-hidden className="size-6" />
                </span>
                <h3 className="font-display mt-5 text-2xl font-extrabold text-bz-ink sm:text-3xl">Pay securely</h3>
                <p className="mt-2 text-base leading-relaxed text-bz-ink/75">Checkout is encrypted, and you see the full price, delivery included, before you pay.</p>
              </div>
              <div className="flex-1 rounded-2xl bg-white p-5 shadow-[0_8px_30px_rgb(6_48_42/0.10)]">
                <div className="flex items-center justify-between text-sm text-bz-ink/70">
                  <span>Jollof rice and chicken</span>
                  <span className="tabular-nums">₦3,500</span>
                </div>
                <div className="mt-2 flex items-center justify-between text-sm text-bz-ink/70">
                  <span>Delivery</span>
                  <span className="tabular-nums">₦500</span>
                </div>
                <div className="mt-3 flex items-center justify-between border-t border-dashed border-bz-ink/20 pt-3 font-bold text-bz-ink">
                  <span>Total</span>
                  <span className="font-display text-xl tabular-nums">₦4,000</span>
                </div>
                <div className="mt-4 flex h-11 items-center justify-center gap-2 rounded-lg bg-bz-deep text-sm font-bold text-white">
                  <Lock aria-hidden className="size-4" />
                  Pay ₦4,000
                </div>
              </div>
            </article>
          </Reveal>

          {/* Help that answers */}
          <Reveal delay={100}>
            <article className="flex h-full flex-col rounded-3xl bg-bz-deep p-6 text-white sm:p-8">
              <span className="flex size-12 items-center justify-center rounded-2xl bg-white text-bz-deep">
                <MessageCircle aria-hidden className="size-6" />
              </span>
              <h3 className="font-display mt-5 text-2xl font-extrabold sm:text-3xl">Help that answers</h3>
              <p className="mt-2 text-base leading-relaxed text-white/85">Something off with your order? Message us and we&apos;ll sort it out.</p>
              <div className="mt-6 flex flex-1 flex-col justify-end gap-2.5 text-sm">
                <p className="max-w-[85%] self-start rounded-2xl rounded-bl-md bg-white px-4 py-2.5 text-bz-ink">My order came without the plantain.</p>
                <p className="max-w-[85%] self-end rounded-2xl rounded-br-md bg-bz-aqua px-4 py-2.5 font-semibold text-bz-ink">So sorry about that. We&apos;re fixing it now.</p>
                <p className="flex items-center gap-1 self-end text-xs text-white/75">
                  <CheckCheck aria-hidden className="size-4 text-bz-aqua" /> Seen just now
                </p>
              </div>
            </article>
          </Reveal>

          {/* Partners we've checked */}
          <Reveal delay={100}>
            <article className="flex h-full flex-col rounded-3xl bg-bz-core p-6 text-bz-ink sm:p-8">
              <span className="flex size-12 items-center justify-center rounded-2xl bg-bz-ink text-bz-aqua">
                <BadgeCheck aria-hidden className="size-6" />
              </span>
              <h3 className="font-display mt-5 text-2xl font-extrabold sm:text-3xl">Partners we&apos;ve checked</h3>
              <p className="mt-2 text-base leading-relaxed">Restaurants, shops, hotels and cinemas are reviewed before they join.</p>
              <div className="mt-6 flex flex-wrap gap-3">
                {[UtensilsCrossed, ShoppingBasket, BedDouble, Clapperboard].map((Icon, i) => (
                  <span key={i} className="relative flex size-14 items-center justify-center rounded-2xl bg-white/90">
                    <Icon aria-hidden className="size-6" />
                    <span className="absolute -top-1.5 -right-1.5 flex size-5 items-center justify-center rounded-full bg-bz-ink text-bz-aqua">
                      <BadgeCheck aria-hidden className="size-3.5" />
                    </span>
                  </span>
                ))}
              </div>
            </article>
          </Reveal>

          {/* Follow your order */}
          <Reveal className="lg:col-span-2" delay={200}>
            <article className="flex h-full flex-col gap-8 rounded-3xl bg-bz-ink p-6 text-white sm:p-8 md:flex-row md:items-center">
              <div className="md:w-[45%]">
                <span className="flex size-12 items-center justify-center rounded-2xl bg-bz-aqua text-bz-ink">
                  <Bike aria-hidden className="size-6" />
                </span>
                <h3 className="font-display mt-5 text-2xl font-extrabold sm:text-3xl">Follow your order</h3>
                <p className="mt-2 text-base leading-relaxed text-white/85">See when it&apos;s accepted, picked up and nearly with you. No guessing, no calling around.</p>
              </div>
              <div className="flex flex-1 flex-col gap-3">
                {[
                  { t: "Order accepted", s: "Mama's Kitchen is preparing it", ago: "8 min ago" },
                  { t: "Rider picked up your order", s: "On the way to you", ago: "Just now" },
                ].map((n) => (
                  <div key={n.t} className="flex items-center gap-3 rounded-2xl bg-white p-3.5 text-bz-ink">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-bz-mint text-bz-deep">
                      <Bike aria-hidden className="size-5" />
                    </span>
                    <span className="min-w-0 flex-1 leading-tight">
                      <span className="block truncate text-sm font-extrabold">{n.t}</span>
                      <span className="block truncate text-xs text-bz-ink/70">{n.s}</span>
                    </span>
                    <span className="shrink-0 text-xs text-bz-ink/60">{n.ago}</span>
                  </div>
                ))}
              </div>
            </article>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
