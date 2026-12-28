import Link from "next/link";
import { Logo } from "@/components/brand/Logo";

/** Desktop-only footer. */
export function SiteFooter() {
  const link = "text-ink-muted hover:text-primary-700";
  return (
    <footer className="mt-16 hidden border-t border-cream-200 md:block">
      <div className="mx-auto grid max-w-7xl grid-cols-[1.4fr_1fr_1fr] gap-8 px-6 py-10 text-sm">
        <div className="flex flex-col gap-2">
          <Logo />
          <p className="max-w-xs text-ink-muted">Affordable food from local spots in Enugu.</p>
        </div>

        <nav aria-label="Bestyy" className="flex flex-col gap-2">
          <h2 className="font-bold text-ink">Bestyy</h2>
          <Link href="/about" className={link}>About</Link>
          <Link href="/help" className={link}>Help</Link>
          <Link href="/vendor" className="font-semibold text-primary-600 hover:text-primary-700">Sell on Bestyy</Link>
        </nav>

        <nav aria-label="Explore" className="flex flex-col gap-2">
          <h2 className="font-bold text-ink">Explore</h2>
          <Link href="/browse" className={link}>Browse meals</Link>
          <Link href="/chat" className={link}>Ask Bestyy</Link>
          <Link href="/orders" className={link}>Your orders</Link>
        </nav>
      </div>
      <p className="border-t border-cream-200 py-4 text-center text-xs text-ink-muted">
        © <CopyrightYear /> Bestyy
      </p>
    </footer>
  );
}

/** Cached so the prerendered shell doesn't read the clock (required with cacheComponents). */
async function CopyrightYear() {
  "use cache";
  return <>{new Date().getFullYear()}</>;
}
