import type { Metadata } from "next";
import Link from "next/link";
import { buttonClasses } from "@/components/ui/Button";

export const metadata: Metadata = { title: "Sell on Bestyy" };

const PERKS = [
  { title: "Reach new customers", text: "People in your area search by budget, so affordable meals get found." },
  { title: "You set your menu and prices", text: "Mark dishes sold out and open or close your kitchen when you need to." },
  { title: "Simple orders", text: "Each order arrives with the dishes, the address and whether it is delivery or pickup." },
];

/** Placeholder: vendor sign-up and terms don't exist yet. Sample text only. */
export default function SellPage() {
  return (
    <section className="mx-auto flex max-w-2xl flex-col gap-4 md:py-6">
      <h1 className="text-[26px] font-extrabold tracking-[-0.02em] text-ink">Sell on Bestyy</h1>
      <p className="text-[15px] leading-relaxed text-ink">Run a kitchen, canteen or food spot in Enugu? Bestyy puts your meals in front of people who are looking for good food at a fair price.</p>
      <ul className="flex flex-col gap-2">
        {PERKS.map((p) => (
          <li key={p.title} className="rounded-card bg-white p-3.5 shadow-card">
            <h2 className="text-[15px] font-extrabold text-ink">{p.title}</h2>
            <p className="mt-0.5 text-sm text-ink-muted">{p.text}</p>
          </li>
        ))}
      </ul>
      <p className="rounded-card bg-cream-200 px-3 py-2.5 text-sm text-ink">Vendor sign-up opens soon. This page is sample text until the team confirms how it works.</p>
      <Link href="/help" className={buttonClasses({ variant: "secondary", size: "lg" })}>
        Questions? Visit Help
      </Link>
    </section>
  );
}
