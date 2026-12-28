import type { Metadata } from "next";
import Link from "next/link";
import { buttonClasses } from "@/components/ui/Button";

export const metadata: Metadata = { title: "About · Bestyy" };

const STEPS = [
  { title: "Set your budget", text: "Tell Bestyy how much you want to spend on food today." },
  { title: "See what fits", text: "We show meals from local kitchens that fit it, with delivery already counted." },
  { title: "Order and track", text: "Pay once per kitchen and follow your order until it arrives." },
];

/** Placeholder copy: the business writes the real story. */
export default function AboutPage() {
  return (
    <section className="mx-auto flex max-w-2xl flex-col gap-4 md:py-6">
      <h1 className="text-[26px] font-extrabold tracking-[-0.02em] text-ink">About Bestyy</h1>
      <p className="text-[15px] leading-relaxed text-ink">
        Bestyy helps people in Enugu eat well on a budget. We bring together small local kitchens and show you what you can
        actually afford, delivery included, so there are no surprises at checkout.
      </p>
      <ol className="flex flex-col gap-2">
        {STEPS.map((s, i) => (
          <li key={s.title} className="flex gap-3 rounded-card bg-white p-3.5 shadow-card">
            <span aria-hidden className="flex size-7 shrink-0 items-center justify-center rounded-full bg-brand-gradient text-sm font-extrabold text-cream-100">
              {i + 1}
            </span>
            <div>
              <h2 className="text-[15px] font-extrabold text-ink">{s.title}</h2>
              <p className="mt-0.5 text-sm text-ink-muted">{s.text}</p>
            </div>
          </li>
        ))}
      </ol>
      <p className="text-sm text-ink-muted">Bestyy is starting in Enugu. This page is sample text until the team writes the real story.</p>
      <Link href="/browse" className={buttonClasses({ size: "lg" })}>
        Browse meals
      </Link>
    </section>
  );
}
