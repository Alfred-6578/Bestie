import Link from "next/link";
import { ArrowRight, Plus } from "lucide-react";
import { Reveal } from "./Reveal";

/**
 * FAQ. Plain <details> rows: no JavaScript, works with the keyboard and screen readers, and only one
 * row is open at a time (shared name). ALL ANSWERS ARE PLACEHOLDERS to be checked against the real
 * policies. The ones that repeat the app's own wording (budget, delivery in the total, nothing
 * ordered without your OK) are marked "from app". Nothing here promises refunds, timings, fees or cities.
 */
const FAQS = [
  { q: "How does the budget work?", a: "Tell Ask Bestyy what you want to spend. It only shows meals where the total, with delivery added, fits inside your budget." }, // from app
  { q: "Is delivery included in the price I see?", a: "In Ask Bestyy, yes. The total you see already has delivery in it. At checkout you see the full amount before you pay." }, // from app
  { q: "Will Bestyy order without asking me?", a: "Never. Bestyy only suggests. Nothing is ordered without your OK, and nothing is charged until you pay." }, // from app
  { q: "How do I pay?", a: "You pay online when you check out. You see the full amount before you confirm." }, // placeholder
  { q: "Where does Bestyy deliver?", a: "We're adding places as we grow. Put your address in at the top of the page to see if we reach you." }, // placeholder, no cities named
  { q: "What if something goes wrong with my order?", a: "Message us from the help page and we'll sort it out with you." }, // placeholder, no refund promises
  { q: "I run a kitchen or shop, or I have a bike. Can I join?", a: "Yes. Use the buttons in the \"Work with Bestyy\" section above to get started." }, // placeholder
];

export function FaqSection() {
  return (
    <section id="faq" className="scroll-mt-20 bg-white py-14 md:py-24">
      {/* phone: heading, questions, then the help line and button. desktop: heading and help on the left, questions on the right. */}
      <div className="mx-auto grid max-w-[120rem] gap-6 px-[clamp(1rem,4vw,3.75rem)] lg:grid-cols-[1fr_1.5fr] lg:grid-rows-[auto_1fr] lg:gap-x-20 lg:gap-y-8">
        <Reveal className="lg:col-start-1 lg:row-start-1">
          <p className="text-sm font-bold tracking-widest text-bz-deep uppercase">Questions</p>
          <h2 className="font-display mt-3 text-4xl leading-[1.02] font-extrabold tracking-[-0.02em] text-balance text-bz-ink sm:text-5xl lg:text-6xl">
            Got questions? Quick answers.
          </h2>
        </Reveal>

        <Reveal delay={100} className="lg:col-start-2 lg:row-span-2 lg:row-start-1">
          <div className="border-t border-bz-ink/15">
            {FAQS.map(({ q, a }, i) => (
              <details key={q} name="faq" open={i === 0} className="group border-b border-bz-ink/15">
                <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-4 py-4 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bz-deep sm:gap-6 sm:py-5 [&::-webkit-details-marker]:hidden">
                  <span className="font-display text-lg leading-snug font-extrabold text-bz-ink sm:text-2xl">{q}</span>
                  <span aria-hidden className="flex size-10 shrink-0 items-center justify-center rounded-full bg-bz-mint text-bz-deep transition-transform duration-300 group-open:rotate-45">
                    <Plus className="size-5" />
                  </span>
                </summary>
                <p className="max-w-2xl pb-5 text-base leading-relaxed text-bz-ink/80 group-open:[animation:rise_.35s_ease-out_both] sm:pb-6 sm:text-lg">{a}</p>
              </details>
            ))}
          </div>
        </Reveal>

        <Reveal delay={150} className="lg:col-start-1 lg:row-start-2 lg:self-start">
          <p className="max-w-md text-base leading-relaxed text-bz-ink/80 sm:text-lg">Can&apos;t find yours? Our help page has more, and you can message us from there.</p>
          <Link
            href="/help"
            className="mt-5 inline-flex h-13 w-full items-center justify-center gap-2 rounded-md border-2 border-bz-deep px-7 text-base font-bold text-bz-deep transition-transform duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bz-deep active:scale-[0.97] sm:w-fit sm:justify-start"
          >
            Visit the help page
            <ArrowRight aria-hidden className="size-5" />
          </Link>
        </Reveal>
      </div>
    </section>
  );
}
