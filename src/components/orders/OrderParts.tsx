"use client";

import { useRouter } from "next/navigation";
import { Check } from "lucide-react";
import { useBasket } from "@/components/basket/BasketProvider";
import { Button } from "@/components/ui/Button";
import { MOCK_EPOCH, getDishes } from "@/lib/mock/queries";
import type { Order } from "@/lib/orders";
import { useNow } from "@/lib/useNow";

/** Re-adds an order's dishes to the basket (at today's prices and availability) and opens it. */
export function ReorderButton({
  order,
  variant = "secondary",
}: {
  order: Order;
  variant?: "primary" | "secondary";
}) {
  const { add } = useBasket();
  const router = useRouter();
  const now = useNow() ?? MOCK_EPOCH;
  return (
    <Button
      variant={variant}
      onClick={() => {
        const live = new Map(getDishes(null, now).map((d) => [d.id, d]));
        for (const l of order.lines) {
          const dish = live.get(l.dishId);
          if (dish?.available)
            add(dish, {
              qty: l.qty,
              extra: Math.max(0, l.price - dish.price),
              summary: l.options ?? [],
            });
        }
        router.push("/basket");
      }}
    >
      Order again
    </Button>
  );
}

/** Horizontal progress: one segment per step, filled up to the current step, with the step names underneath. */
export function StepBar({
  steps,
}: {
  steps: { label: string; done: boolean; current: boolean }[];
}) {
  return (
    <div>
      <div aria-hidden className="flex gap-1">
        {steps.map((s, i) => (
          <span
            key={i}
            className={`h-1.5 flex-1 rounded-tag ${s.done ? "bg-primary-400" : "bg-cream-200"}`}
          />
        ))}
      </div>
      <ol className="mt-1.5 flex gap-1" aria-label="Progress">
        {steps.map((s, i) => (
          <li
            key={i}
            aria-current={s.current ? "step" : undefined}
            className={`flex-1 text-[11px] leading-tight ${s.current ? "font-extrabold text-ink" : s.done ? "font-semibold text-ink-muted" : "font-medium text-neutral-500"}`}
          >
            {s.label.replace("Preparing your food", "Preparing")}
          </li>
        ))}
      </ol>
    </div>
  );
}

export function Tick() {
  return (
    <span
      aria-hidden
      className="flex size-6 items-center justify-center rounded-full bg-bz-deep text-white"
    >
      <Check className="size-3.5" strokeWidth={3.2} />
    </span>
  );
}
