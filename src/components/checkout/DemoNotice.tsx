import { Info } from "lucide-react";

/** Shown at checkout and payment while there is no backend. Remove once real payments and orders exist. */
export function DemoNotice({ className = "" }: { className?: string }) {
  return (
    <p className={`flex items-start gap-2 rounded-card bg-cream-200 px-3 py-2.5 text-[13px] leading-snug text-ink ${className}`}>
      <Info aria-hidden className="mt-px size-4 shrink-0 text-ink-muted" />
      <span>
        <strong className="font-extrabold">Prototype.</strong> Sign-in, payment, orders and tracking are simulated. No real money moves and nothing is sent to a kitchen.
      </span>
    </p>
  );
}
