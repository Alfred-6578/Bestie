import type { DishCategory } from "@/lib/types";

// Tones shown behind a photo while it loads (warm, roughly matching the food).
export const PLACEHOLDER_TONES: Record<DishCategory | "all", string> = {
  all: "#d9a25f",
  rice: "#d9a25f",
  swallow: "#e0c48a",
  soup: "#b65a2c",
  beans: "#a8703a",
  noodles: "#d8b45a",
  grills: "#9a4a2a",
  snacks: "#8a9a5b",
  breakfast: "#c8b28a",
  drinks: "#a0522d",
};

/**
 * Food photo. `fill` = full width at a fixed height (cards); otherwise a square of `size`.
 * Radius comes from `className` so callers keep nested corners concentric.
 */
export function DishThumb({
  imageUrl,
  category,
  size = 64,
  fill = false,
  dimmed = false,
  className = "rounded-media",
}: {
  imageUrl?: string;
  category: DishCategory;
  size?: number;
  fill?: boolean;
  dimmed?: boolean;
  className?: string;
}) {
  return (
    <div
      aria-hidden
      className={`shrink-0 overflow-hidden ${fill ? "h-full w-full" : ""} ${dimmed ? "grayscale" : ""} ${className}`}
      style={{ background: imageUrl ? PLACEHOLDER_TONES[category] : "var(--color-cream-200)", ...(fill ? {} : { width: size, height: size }) }}
    >
      {imageUrl ? (
        // eslint-disable-next-line @next/next/no-img-element -- mock photos; switch to next/image when real image hosting is decided
        <img src={imageUrl} alt="" loading="lazy" decoding="async" className="size-full object-cover" />
      ) : (
        // No photo yet: the category cut-out on cream, so it reads as "food", not a broken image.
        // eslint-disable-next-line @next/next/no-img-element -- static cut-out
        <img src={`/categories/${category}.webp`} alt="" loading="lazy" decoding="async" className="size-full object-contain p-[12%]" />
      )}
    </div>
  );
}
