import type { ReactNode } from "react";

export type TagTone = "accent" | "success" | "warning" | "error" | "info" | "neutral";

// Light background + dark text: every combination passes 4.5:1.
const tones: Record<TagTone, string> = {
  accent: "bg-accent-100 text-accent-800",
  success: "bg-success-100 text-success-700",
  warning: "bg-warning-100 text-warning-700",
  error: "bg-error-100 text-error-700",
  info: "bg-info-100 text-info-700",
  neutral: "bg-cream-200 text-ink",
};

/** Small non-interactive label: "Verified", "Sold out", "Pickup only". */
export function Tag({ tone = "neutral", icon, children }: { tone?: TagTone; icon?: ReactNode; children: ReactNode }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-tag px-2 py-0.5 text-xs font-bold whitespace-nowrap tabular-nums ${tones[tone]}`}
    >
      {icon}
      {children}
    </span>
  );
}

/**
 * Selling badge on photos: "Bestseller", "Popular", "Save 10%".
 * Solid orange (ink text, 6.0:1) or white with orange text.
 */
export function Badge({ variant = "solid", children }: { variant?: "solid" | "light"; children: ReactNode }) {
  return (
    <span
      className={`inline-flex rounded-tag px-1.5 py-0.5 text-[10.5px] font-extrabold tracking-[0.03em] uppercase ${
        variant === "solid" ? "bg-accent-500 text-ink" : "bg-white text-accent-800"
      }`}
    >
      {children}
    </span>
  );
}
