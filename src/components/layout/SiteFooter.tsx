import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { getAreas } from "@/lib/mock/queries";

/**
 * Desktop-only footer. Area links give Google crawlable "cheap food in <area>" pages later
 * (they point at Browse filtered by area for now).
 */
export function SiteFooter() {
  return (
    <footer className="mt-16 hidden border-t border-cream-200 md:block">
      <div className="mx-auto grid max-w-7xl grid-cols-4 gap-8 px-6 py-10 text-sm">
        <div className="flex flex-col gap-2">
          <Logo />
          <p className="text-ink-muted">Affordable food from local spots in Enugu.</p>
        </div>

        <nav aria-label="Bestie" className="flex flex-col gap-2">
          <h2 className="font-bold text-ink">Bestie</h2>
          <Link href="/help" className="text-ink-muted hover:text-primary-700">Help</Link>
          <Link href="/about" className="text-ink-muted hover:text-primary-700">About</Link>
          <Link href="/vendor" className="font-semibold text-primary-600 hover:text-primary-700">Sell on Bestie</Link>
          <Link href="/credits" className="text-ink-muted hover:text-primary-700">Photo credits</Link>
        </nav>

        <nav aria-label="Cheap food by area" className="col-span-2 flex flex-col gap-2">
          <h2 className="font-bold text-ink">Cheap food in Enugu</h2>
          <ul className="grid grid-cols-2 gap-x-6 gap-y-2">
            {getAreas().map((area) => (
              <li key={area.id}>
                <Link href={`/browse?area=${area.id}`} className="text-ink-muted hover:text-primary-700">
                  Cheap food in {area.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <p className="border-t border-cream-200 py-4 text-center text-xs text-ink-muted">
        © <CopyrightYear /> Bestie
      </p>
    </footer>
  );
}

/** Cached so the prerendered shell doesn't read the clock (required with cacheComponents). */
async function CopyrightYear() {
  "use cache";
  return <>{new Date().getFullYear()}</>;
}
