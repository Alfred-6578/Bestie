"use client";

import Link from "next/link";
import { ChevronRight, ReceiptText } from "lucide-react";
import type { ReactNode } from "react";
import { useAuth } from "@/components/auth/AuthProvider";
import { useMemo, useState } from "react";
import { useArea } from "@/components/area/AreaProvider";
import { useBudget } from "@/components/budget/BudgetProvider";
import { DishCard } from "@/components/food/DishCard";
import { DishThumb } from "@/components/food/DishThumb";
import { Shelf } from "@/components/home/Shelf";
import { buttonClasses, Button } from "@/components/ui/Button";
import { clockTime } from "@/lib/orders";
import { formatNaira } from "@/lib/format";
import { MOCK_EPOCH, getDishes } from "@/lib/mock/queries";
import { dishTotal } from "@/lib/pricing";
import {
  orderProgress,
  placedLabel,
  useOrders,
  type Order,
} from "@/lib/orders";
import { useNow } from "@/lib/useNow";
import { HungryAside } from "./HungryAside";
import { ReorderButton, StepBar } from "./OrderParts";

const itemsText = (o: Order) => {
  const n = o.lines.reduce((m, l) => m + l.qty, 0);
  return `${n} ${n === 1 ? "item" : "items"}`;
};

function ActiveCard({ order, now }: { order: Order; now: number }) {
  const p = orderProgress(order, now);
  const first = order.lines[0];
  const more = order.lines.length - 1;
  return (
    <li>
      <Link
        href={`/orders/${order.id}`}
        className="block rounded-card bg-white p-3.5 shadow-card transition-shadow hover:shadow-float focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600 md:p-4"
      >
        <div className="flex gap-3">
          <DishThumb
            imageUrl={first.imageUrl}
            category={first.category}
            size={72}
            className="rounded-media"
          />
          <div className="min-w-0 flex-1">
            <p className="truncate text-[15px] font-extrabold text-ink">
              {order.vendorName}
            </p>
            <p className="mt-0.5 line-clamp-2 text-[13px] leading-snug text-ink-muted">
              {order.lines.length === 1
                ? `${first.qty} × ${first.name}`
                : `${first.qty} × ${first.name} + ${more} more`}
            </p>
            <p className="mt-1 text-xs text-ink-muted">
              {order.id} ·{" "}
              <span className="font-bold text-ink tabular-nums">
                {formatNaira(order.total)}
              </span>
            </p>
          </div>
          <ChevronRight
            aria-hidden
            className="mt-0.5 size-5 shrink-0 text-ink-muted"
          />
        </div>

        <div className="mt-3 flex items-baseline justify-between gap-3">
          <p className="text-[15px] font-extrabold text-primary-700">
            {p.current.label}
          </p>
          <p className="shrink-0 text-sm font-extrabold text-ink tabular-nums">
            {p.delivery
              ? `Arrives about ${clockTime(p.doneAt)}`
              : p.current.key === "ready"
                ? "Ready now"
                : `Ready about ${clockTime(order.placedAt + 15 * 60000)}`}
          </p>
        </div>
        <div className="mt-2">
          <StepBar steps={p.steps} />
        </div>
      </Link>
    </li>
  );
}

/** "Hungry again?": a row of meals under the orders, for when the list is short. */
function HungryAgain() {
  const { area } = useArea();
  const { budget } = useBudget();
  const now = useNow() ?? MOCK_EPOCH;
  const dishes = useMemo(() => {
    const open = getDishes(area?.id, now).filter(
      (d) => d.available && d.category !== "drinks",
    );
    const pool =
      budget !== null ? open.filter((d) => dishTotal(d) <= budget) : open;
    return pool.sort((a, b) => b.popularity - a.popularity).slice(0, 3);
  }, [area?.id, now, budget]);
  if (dishes.length === 0) return null;
  return (
    <div className="mt-auto pt-10 lg:hidden">
      <Shelf
        title="Hungry again?"
        subtitle={
          budget !== null
            ? `Meals that fit your ₦${budget.toLocaleString("en-NG")}`
            : "Popular right now"
        }
        columns={3}
      >
        {dishes.map((d) => (
          <DishCard key={d.id} dish={d} budget={budget ?? undefined} />
        ))}
      </Shelf>
    </div>
  );
}

function PastRow({ order, now }: { order: Order; now: number }) {
  const delivery = order.fulfilment === "delivery";
  return (
    <li className="flex items-center gap-3 rounded-card bg-white p-3.5 shadow-card md:p-4">
      <Link
        href={`/orders/${order.id}`}
        className="min-w-0 flex-1 rounded-control focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary-600"
      >
        <p className="truncate text-[15px] font-extrabold text-ink">
          {order.vendorName}
        </p>
        <p className="mt-0.5 truncate text-xs text-ink-muted">
          {delivery ? "Delivered" : "Collected"} ·{" "}
          {placedLabel(order.placedAt, now)}
        </p>
        <p className="mt-0.5 truncate text-xs text-ink-muted">
          {itemsText(order)} ·{" "}
          <span className="font-bold text-ink tabular-nums">
            {formatNaira(order.total)}
          </span>
        </p>
      </Link>
      <ReorderButton order={order} />
    </li>
  );
}

export function OrdersScreen() {
  const { signedIn, openSignIn } = useAuth();
  const { orders } = useOrders();
  const now = useNow();
  /** The tab the person picked; until then, "In progress" if there is anything in progress, else "Past orders". */
  const [picked, setPicked] = useState<"active" | "past" | null>(null);

  if (now === null) {
    return (
      <div aria-hidden className="mx-auto flex max-w-3xl flex-col gap-3">
        <div className="h-8 w-32 animate-pulse rounded-tag bg-cream-200" />
        <div className="h-28 animate-pulse rounded-card bg-cream-200" />
      </div>
    );
  }

  const active = orders.filter((o) => !orderProgress(o, now).finished);
  const past = orders.filter((o) => orderProgress(o, now).finished);

  const tab = picked ?? (active.length > 0 ? "active" : "past");
  const tabs = [
    { id: "active" as const, label: "In progress", count: active.length },
    { id: "past" as const, label: "Past orders", count: past.length },
  ];

  const empty = (title: string, text: ReactNodeLike, action: ReactNodeLike) => (
    <div className="flex min-h-[60dvh] flex-col items-center justify-center rounded-box bg-white px-6 py-10 text-center shadow-card">
      <span
        aria-hidden
        className="flex size-24 items-center justify-center rounded-full bg-cream-200 text-ink-muted md:size-28"
      >
        <ReceiptText className="size-10 md:size-12" strokeWidth={1.5} />
      </span>
      <h1 className="mt-5 text-2xl font-extrabold tracking-tight text-ink">
        {title}
      </h1>
      <p className="mt-1.5 max-w-xs text-[15px] text-balance text-ink-muted">
        {text}
      </p>
      <div className="mt-6">{action}</div>
    </div>
  );

  return (
    // Fills the screen so the "Hungry again?" row (mt-auto) sits at the bottom, above the footer.
    <div
      className={`mx-auto flex min-h-[calc(100dvh-7.5rem)] flex-col pb-6 md:min-h-[calc(100dvh-9rem)] md:pb-10 ${signedIn && orders.length > 0 ? "max-w-3xl lg:max-w-none lg:px-4" : "max-w-3xl"}`}
    >
      {!signedIn ? (
        empty(
          "Sign in to see your orders",
          "Your orders and their live status show up here once you've signed in.",
          <Button size="lg" onClick={() => openSignIn()}>
            Sign in
          </Button>,
        )
      ) : orders.length === 0 ? (
        empty(
          "No orders yet",
          "When you place an order you can follow it here.",
          <Link href="/home" className={buttonClasses({ size: "lg" })}>
            Browse meals
          </Link>,
        )
      ) : (
        <>
          <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start lg:gap-8">
            <div>
              <h1 className="text-[22px] font-extrabold tracking-tight text-ink md:text-3xl">
                Your orders
              </h1>
              <div
                role="tablist"
                aria-label="Order status"
                className="mt-4 flex gap-6 border-b border-cream-200"
              >
                {tabs.map((t) => {
                  const selected = tab === t.id;
                  return (
                    <button
                      key={t.id}
                      role="tab"
                      type="button"
                      id={`orders-tab-${t.id}`}
                      aria-selected={selected}
                      aria-controls="orders-panel"
                      tabIndex={selected ? 0 : -1}
                      onClick={() => setPicked(t.id)}
                      onKeyDown={(e) => {
                        if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
                          const other = t.id === "active" ? "past" : "active";
                          setPicked(other);
                          document
                            .getElementById(`orders-tab-${other}`)
                            ?.focus();
                        }
                      }}
                      className={`-mb-px flex items-center gap-2 border-b-2 pb-2.5 text-[15px] font-extrabold transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary-600 ${
                        selected
                          ? "border-primary-600 text-ink"
                          : "border-transparent text-ink-muted hover:text-ink"
                      }`}
                    >
                      {t.label}
                      <span
                        className={`rounded-full px-1.5 text-xs tabular-nums ${selected ? "bg-bz-deep text-white" : "bg-cream-200 text-ink-muted"}`}
                      >
                        {t.count}
                      </span>
                    </button>
                  );
                })}
              </div>
              <div
                role="tabpanel"
                id="orders-panel"
                aria-labelledby={`orders-tab-${tab}`}
                className="mt-4"
              >
                {tab === "active" ? (
                  active.length > 0 ? (
                    <ul className="flex flex-col gap-3">
                      {active.map((o) => (
                        <ActiveCard key={o.id} order={o} now={now} />
                      ))}
                    </ul>
                  ) : (
                    <p className="rounded-card bg-white p-4 text-sm text-ink-muted shadow-card">
                      Nothing in progress right now.
                    </p>
                  )
                ) : past.length > 0 ? (
                  <ul className="flex flex-col gap-3">
                    {past.map((o) => (
                      <PastRow key={o.id} order={o} now={now} />
                    ))}
                  </ul>
                ) : (
                  <p className="rounded-card bg-white p-4 text-sm text-ink-muted shadow-card">
                    No past orders yet. Finished orders show up here.
                  </p>
                )}
              </div>
            </div>
            <div className="lg:sticky lg:top-20 lg:self-start">
              <HungryAside />
            </div>
          </div>
          {orders.length <= 3 && <HungryAgain />}
        </>
      )}
    </div>
  );
}

type ReactNodeLike = ReactNode;
