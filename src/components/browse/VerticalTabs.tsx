import Link from "next/link";
import { VERTICALS, VERTICAL_IDS, type Vertical } from "@/lib/verticals";

/** Eat | Shop | Stay | Watch as plain underlined tabs. Eat is /browse; the others carry ?v=. */
export function VerticalTabs({
  current,
  hrefFor,
  label = "Browse by",
}: {
  current: Vertical;
  hrefFor?: (v: Vertical) => string;
  label?: string;
}) {
  return (
    <nav aria-label={label} className="border-b border-ink/10">
      <ul className="flex">
        {VERTICAL_IDS.map((id) => {
          const { label, icon: Icon } = VERTICALS[id];
          const on = id === current;
          return (
            <li key={id} className="flex-1 md:flex-none">
              <Link
                href={
                  hrefFor
                    ? hrefFor(id)
                    : id === "eat"
                      ? "/browse"
                      : `/browse?v=${id}`
                }
                replace
                scroll={false}
                aria-current={on ? "page" : undefined}
                className={`-mb-px flex h-11 items-center justify-center gap-1.5 border-b-[3px] px-3 text-sm font-extrabold focus-visible:outline-2 focus-visible:outline-primary-600 md:px-6 ${
                  on
                    ? "border-bz-deep text-ink"
                    : "border-transparent text-ink-muted hover:text-ink"
                }`}
              >
                <Icon aria-hidden className="size-4.5" />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
