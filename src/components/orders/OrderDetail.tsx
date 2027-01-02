"use client";

import Link from "next/link";
import { ChevronRight, MapPin, Store } from "lucide-react";
import { SummaryRow } from "@/components/basket/BasketScreen";
import { DishThumb } from "@/components/food/DishThumb";
import { buttonClasses } from "@/components/ui/Button";
import { formatNaira } from "@/lib/format";
import { clockTime, orderProgress, placedLabel, useOrders } from "@/lib/orders";
import { useNow } from "@/lib/useNow";
import { ReorderButton, Tick } from "./OrderParts";

export function OrderDetail({ id }: { id: string }) {
  const { orders } = useOrders();
  const now = useNow();

  if (now === null) {
    return (
      <div aria-hidden className="mx-auto flex max-w-2xl flex-col gap-3">
        <div className="h-8 w-40 animate-pulse rounded-tag bg-cream-200" />
        <div className="h-64 animate-pulse rounded-card bg-cream-200" />
      </div>
    );
  }

  const order = orders.find((o) => o.id === id);
  if (!order) {
    return (
      <div className="mx-auto flex min-h-[50dvh] max-w-2xl flex-col items-center justify-center rounded-box bg-white px-6 py-10 text-center shadow-card">
        <h1 className="text-2xl font-extrabold tracking-tight text-ink">
          We can&apos;t find that order
        </h1>
        <p className="mt-1.5 max-w-xs text-[15px] text-balance text-ink-muted">
          It may have been placed on another device.
        </p>
        <Link
          href="/orders"
          className={`${buttonClasses({ size: "lg" })} mt-6`}
        >
          Your orders
        </Link>
      </div>
    );
  }

  const p = orderProgress(order, now);
  const delivery = order.fulfilment === "delivery";
  const items = order.lines.reduce((n, l) => n + l.qty, 0);

  return (
    <div className="mx-auto max-w-2xl pb-6 md:pb-10 lg:max-w-none">
      <nav
        aria-label="Breadcrumb"
        className="flex items-center gap-1.5 text-sm"
      >
        <Link
          href="/orders"
          className="rounded-control py-1 font-bold text-ink-muted hover:text-ink focus-visible:outline-2 focus-visible:outline-primary-600"
        >
          Orders
        </Link>
        <span aria-hidden className="text-ink-muted">
          /
        </span>
        <span
          aria-current="page"
          className="font-extrabold text-ink tabular-nums"
        >
          {order.id}
        </span>
      </nav>

      {/* lg+: status, progress and places on the left; receipt and actions in a sticky right column. */}
      <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start lg:gap-8">
        <div>
          {/* Status */}
          <section
            aria-label="Order status"
            className="mt-2 rounded-card bg-primary-900 p-4 text-white shadow-card md:p-5"
          >
            <p className="text-xs font-bold tracking-[0.04em] text-white/70 uppercase">
              Placed {placedLabel(order.placedAt, now)}
            </p>
            <h1
              className="mt-1.5 text-2xl font-extrabold tracking-tight md:text-[28px]"
              aria-live="polite"
            >
              {p.current.label}
            </h1>
            <p className="mt-1 text-[15px] text-white/85">
              {p.finished
                ? p.delivery
                  ? `Delivered by ${clockTime(p.doneAt)}.`
                  : "Thanks for picking up your order."
                : p.delivery
                  ? `Arriving in about ${p.minsLeft} min (around ${clockTime(p.doneAt)}).`
                  : p.current.key === "ready"
                    ? `Ready now at ${order.vendorName}.`
                    : "We'll tell you when it's ready to collect."}
            </p>
          </section>

          {/* Timeline */}
          <section
            aria-label="Progress"
            className="mt-4 rounded-card bg-white p-4 shadow-card md:p-5"
          >
            <ol>
              {p.steps.map((s, i) => {
                const last = i === p.steps.length - 1;
                return (
                  <li
                    key={s.key}
                    className="relative flex gap-3 pb-5 last:pb-0"
                    aria-current={s.current ? "step" : undefined}
                  >
                    {!last && (
                      <span
                        aria-hidden
                        className={`absolute top-6 bottom-0 left-[11px] w-0.5 ${p.steps[i + 1].done ? "bg-primary-400" : "bg-cream-200"}`}
                      />
                    )}
                    {s.done ? (
                      <Tick />
                    ) : (
                      <span
                        aria-hidden
                        className="size-6 shrink-0 rounded-full border-2 border-cream-200 bg-white"
                      />
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-baseline justify-between gap-3">
                        <p
                          className={`text-[15px] font-extrabold ${s.done ? "text-ink" : "text-ink-muted"}`}
                        >
                          {s.label}
                        </p>
                        <p className="shrink-0 text-xs font-medium text-ink-muted tabular-nums">
                          {s.done ? clockTime(s.at) : `~${clockTime(s.at)}`}
                        </p>
                      </div>
                      {(s.current || s.done) && (
                        <p className="mt-0.5 text-sm text-ink-muted">
                          {s.detail}
                        </p>
                      )}
                    </div>
                  </li>
                );
              })}
            </ol>
          </section>

          {/* Where / from */}
          <section
            aria-label={delivery ? "Delivery details" : "Pickup details"}
            className="mt-4 flex flex-col gap-3 rounded-card bg-white p-4 shadow-card md:p-5"
          >
            <Link
              href={`/vendors/${order.vendorId}`}
              className="-m-2 flex items-start gap-3 rounded-control p-2 transition-colors hover:bg-cream-100 focus-visible:outline-2 focus-visible:outline-primary-600"
            >
              <Store
                aria-hidden
                className="mt-0.5 size-5 shrink-0 text-ink-muted"
              />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-medium text-ink-muted">From</p>
                <p className="text-[15px] font-extrabold text-ink">
                  {order.vendorName}
                </p>
              </div>
              <ChevronRight
                aria-hidden
                className="mt-1.5 size-5 shrink-0 text-ink-muted"
              />
            </Link>
            <div className="flex items-start gap-3">
              <MapPin
                aria-hidden
                className="mt-0.5 size-5 shrink-0 text-ink-muted"
              />
              <div className="min-w-0">
                <p className="text-xs font-medium text-ink-muted">
                  {delivery ? "Delivering to" : "Collect from"}
                </p>
                <p className="text-[15px] font-extrabold text-ink">
                  {delivery
                    ? [order.street, order.area].filter(Boolean).join(", ") ||
                      "Your address"
                    : order.area
                      ? `${order.vendorName}, ${order.area}`
                      : order.vendorName}
                </p>
                {order.note && (
                  <p className="mt-0.5 text-sm text-ink-muted">
                    Note: {order.note}
                  </p>
                )}
              </div>
            </div>
          </section>
        </div>
        <div className="lg:sticky lg:top-20">
          {/* Receipt */}
          <section
            aria-label="Receipt"
            className="mt-4 rounded-card lg:mt-2 bg-white p-4 shadow-card md:p-5"
          >
            <h2 className="text-[15px] font-extrabold text-ink">
              {items} {items === 1 ? "item" : "items"}
            </h2>
            <ul className="mt-2 divide-y divide-cream-200">
              {order.lines.map((l) => (
                <li
                  key={`${l.dishId}-${(l.options ?? []).join("~")}`}
                  className="flex items-center gap-3 py-2.5"
                >
                  <DishThumb
                    imageUrl={l.imageUrl}
                    category={l.category}
                    size={48}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold text-ink">
                      <span className="text-ink-muted tabular-nums">
                        {l.qty} ×{" "}
                      </span>
                      {l.name}
                    </p>
                    {l.options && l.options.length > 0 && (
                      <p className="mt-0.5 text-xs leading-snug font-medium text-ink-muted">
                        {l.options.join(" · ")}
                      </p>
                    )}
                  </div>
                  <p className="shrink-0 text-sm font-bold text-ink tabular-nums">
                    {formatNaira(l.price * l.qty)}
                  </p>
                </li>
              ))}
            </ul>
            <dl className="mt-3 flex flex-col gap-1.5 border-t border-cream-200 pt-3">
              <SummaryRow label="Items" value={formatNaira(order.itemsTotal)} />
              <SummaryRow
                label="Delivery"
                value={
                  order.delivery === 0 ? "Free" : formatNaira(order.delivery)
                }
              />
              <SummaryRow
                label="Service fee"
                value={formatNaira(order.service)}
              />
              {order.discount > 0 && (
                <SummaryRow
                  label="Discount"
                  value={`−${formatNaira(order.discount)}`}
                  tone="good"
                />
              )}
              <div className="my-1 border-t border-cream-200" />
              <SummaryRow
                label="Total paid"
                value={formatNaira(order.total)}
                strong
              />
            </dl>
            <p className="mt-2 text-xs text-ink-muted">
              Paid by {order.method === "card" ? "card" : "bank transfer"}.
            </p>
          </section>

          <div className="mt-4 flex flex-col gap-2 sm:flex-row lg:flex-col">
            <div className="sm:flex-1 lg:flex-none [&>button]:w-full [&>button]:h-13">
              <ReorderButton order={order} variant="primary" />
            </div>
            <Link
              href="/help"
              className={`${buttonClasses({ variant: "secondary", size: "lg" })} sm:flex-1 lg:flex-none`}
            >
              Need help with this order?
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
