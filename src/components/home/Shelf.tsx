import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { ReactNode } from "react";

/**
 * Titled row of cards. Mobile: horizontal scroll with snap (aligned to the 16px margin).
 * Desktop: a single grid row; "View all" leads to the rest.
 */
export function Shelf({
  title,
  subtitle,
  viewAllHref,
  columns = 4,
  itemWidth = "dish",
  empty,
  children,
}: {
  title: string;
  subtitle?: string;
  viewAllHref?: string;
  columns?: 3 | 4;
  /** Mobile card width: dish cards are narrow, vendor cards wide. */
  itemWidth?: "dish" | "vendor";
  /** Shown instead of the row when there are no items. */
  empty?: ReactNode;
  children: ReactNode[];
}) {
  return (
    <section className="flex flex-col gap-3">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-extrabold tracking-[-0.02em] text-ink md:text-[28px]">
            {title}
          </h2>
          {subtitle && (
            <p className="mt-0.5 text-[12.5px] font-semibold text-ink-muted">
              {subtitle}
            </p>
          )}
        </div>
        {viewAllHref && children.length > 0 && (
          <Link
            href={viewAllHref}
            className="inline-flex shrink-0 items-center gap-1 text-[13px] font-extrabold text-primary-600 hover:text-primary-700 focus-visible:outline-2 focus-visible:outline-primary-600"
          >
            View all <ArrowRight aria-hidden className="size-3.5" />
          </Link>
        )}
      </div>

      {children.length === 0 ? (
        <p className="rounded-card bg-white p-4 text-sm text-ink-muted shadow-card">
          {empty}
        </p>
      ) : (
        // `relative` makes the scroller the containing block for absolutely positioned
        // descendants (e.g. sr-only text), so they're clipped instead of widening the page.
        // Vertical padding leaves room for card shadows inside the scroller.
        <ul
          className={`relative -mx-4 flex snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto px-4 py-1.5 [scrollbar-width:none] md:mx-0 md:grid md:snap-none md:gap-4 md:overflow-visible md:px-0 md:py-0 ${
            columns === 3 ? "md:grid-cols-3" : "md:grid-cols-3 lg:grid-cols-4"
          }`}
        >
          {children.map((child, i) => (
            <li
              key={i}
              className={`shrink-0 snap-start md:w-auto ${itemWidth === "vendor" ? "w-[300px]" : "w-[178px]"} ${desktopRowClass(i, columns)}`}
            >
              {child}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

/** Desktop shows one row; mobile keeps every card in the scroller. md = 3 cols, lg = 3 or 4. */
function desktopRowClass(index: number, columns: 3 | 4): string {
  if (index < 3) return "";
  if (columns === 4 && index === 3) return "md:hidden lg:block";
  return "md:hidden";
}
