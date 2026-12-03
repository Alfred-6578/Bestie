import { formatNaira } from "@/lib/format";

/**
 * The running balance for a basket/order: how much of the budget is used and what is left.
 * Guardrail from the design doc: going over budget is always shown, never hidden.
 * The text carries the meaning; the bar is decorative (colour is never the only signal).
 */
export function BudgetMeter({ spent, budget }: { spent: number; budget: number }) {
  const over = spent > budget;
  const diff = Math.abs(budget - spent);
  const pct = budget > 0 ? Math.min(100, (spent / budget) * 100) : 100;

  const label = over ? `${formatNaira(diff)} over budget` : diff === 0 ? "Exactly on budget" : `${formatNaira(diff)} left`;

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-baseline justify-between text-sm tabular-nums">
        <span className={`font-bold ${over ? "text-warning-700" : "text-primary-700"}`}>
          {over ? "⚠ " : ""}
          {label}
        </span>
        <span className="text-neutral-800">
          {formatNaira(spent)} of {formatNaira(budget)}
        </span>
      </div>
      <div aria-hidden className="h-1.5 overflow-hidden rounded-tag bg-neutral-200">
        <div
          className={`h-full transition-[width] duration-300 ${over ? "bg-warning-500" : "bg-primary-600"}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
