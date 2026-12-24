import type { Metadata } from "next";
import Link from "next/link";
import { buttonClasses } from "@/components/ui/Button";

export const metadata: Metadata = { title: "Help · Bestyy" };

const TOPICS = [
  { title: "Payment problem", text: "Money left your account but the order didn't go through, or you were charged twice." },
  { title: "Order cancelled or rejected", text: "The kitchen couldn't make your order." },
  { title: "Delivery problem", text: "Your food is late, didn't arrive, or the rider can't find you." },
  { title: "Something wrong with the food", text: "A dish is missing, wrong, or not what you ordered." },
];

/** Placeholder: topics only. Support contact details and policies come from the business at launch. */
export default function HelpPage() {
  return (
    <section className="mx-auto flex max-w-2xl flex-col gap-4 md:py-6">
      <h1 className="text-[26px] font-extrabold tracking-[-0.02em] text-ink">Help</h1>
      <p className="text-sm text-ink-muted">
        Have your order number ready (it&apos;s on the order page). Support contact details will appear here when Bestyy launches.
      </p>
      <ul className="flex flex-col gap-2">
        {TOPICS.map((t) => (
          <li key={t.title} className="rounded-card bg-white p-3.5 shadow-card">
            <h2 className="text-[15px] font-extrabold text-ink">{t.title}</h2>
            <p className="mt-0.5 text-sm text-ink-muted">{t.text}</p>
          </li>
        ))}
      </ul>
      <Link href="/orders" className={buttonClasses({ variant: "secondary", size: "lg" })}>
        Go to your orders
      </Link>
    </section>
  );
}
