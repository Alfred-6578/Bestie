import { formatNaira } from "@/lib/format";

const sizes = {
  sm: "text-sm",
  md: "text-[17px]",
  lg: "text-2xl",
} as const;

/**
 * Naira amount. Ledger: prices are neutral-1000 (black), extra-bold, tabular numbers so
 * totals line up and don't jump. Orange is reserved for promos/deals.
 */
export function Price({
  amount,
  size = "md",
  muted = false,
}: {
  amount: number;
  size?: keyof typeof sizes;
  /** For crossed-out or secondary amounts. */
  muted?: boolean;
}) {
  return (
    <span
      className={`font-extrabold tracking-tight tabular-nums ${sizes[size]} ${
        muted ? "text-neutral-800" : "text-neutral-1000"
      }`}
    >
      {formatNaira(amount)}
    </span>
  );
}
