import { CATEGORIES } from "@/lib/mock/queries";
import type { DishCategory } from "@/lib/types";

/**
 * Category cut-outs: photoreal dishes (generated in Flow, background removed with macOS Vision,
 * normalised to equal visual weight). Transparent webp, 320×320, in public/categories.
 */
const categoryImage = (id: DishCategory | null) => `/categories/${id ?? "all"}.webp`;

/**
 * Round category buttons with labels. Filters the Home shelves in place.
 * Inactive: dish on a soft cream circle. Active: an orange fill grows out from the centre
 * while the dish lifts slightly; the previous one fades back. Plain colour swap with reduced motion.
 */
export function CategoryCircles({ value, onChange }: { value: DishCategory | null; onChange: (c: DishCategory | null) => void }) {
  const items: { id: DishCategory | null; label: string }[] = [{ id: null, label: "All" }, ...CATEGORIES];
  return (
    <div role="group" aria-label="Filter by category" className="relative -mx-4 overflow-x-auto px-4 py-1.5 [scrollbar-width:none] md:mx-0 md:px-1">
      <ul className="flex gap-3.5 md:gap-5">
        {items.map((c) => {
          const selected = c.id === value;
          return (
            <li key={c.label} className="shrink-0">
              <button
                type="button"
                aria-pressed={selected}
                onClick={() => onChange(c.id)}
                className={`group flex w-16 flex-col items-center gap-1.5 rounded-control text-[12.5px] transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600 md:w-20 ${
                  selected ? "font-extrabold text-ink" : "font-bold text-ink-muted hover:text-ink"
                }`}
              >
                <span aria-hidden className="relative flex size-16 items-center justify-center rounded-full bg-cream-200 md:size-20">
                  {/* Active fill: grows from the centre. */}
                  <span
                    className={`absolute inset-0 rounded-full bg-accent-500 transition-[scale,opacity] duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)] motion-reduce:transition-none ${
                      selected ? "scale-100 opacity-100" : "scale-50 opacity-0"
                    }`}
                  />
                  {/* eslint-disable-next-line @next/next/no-img-element -- small static cut-outs */}
                  <img
                    src={categoryImage(c.id)}
                    alt=""
                    width={320}
                    height={320}
                    loading="lazy"
                    decoding="async"
                    className={`relative size-[86%] object-contain transition-transform duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)] motion-reduce:transition-none ${
                      selected ? "-translate-y-0.5 scale-105" : ""
                    }`}
                  />
                </span>
                {c.label}
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
