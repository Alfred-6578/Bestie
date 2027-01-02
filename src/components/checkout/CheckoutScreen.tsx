"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, type ReactNode } from "react";
import {
  ChevronLeft,
  CreditCard,
  Landmark,
  MapPin,
  Phone,
  Store,
} from "lucide-react";
import { useArea } from "@/components/area/AreaProvider";
import { useAuth } from "@/components/auth/AuthProvider";
import { SummaryRow } from "@/components/basket/BasketScreen";
import { useBasket } from "@/components/basket/BasketProvider";
import { useBasketSummary } from "@/components/basket/useBasketSummary";
import { useBudget } from "@/components/budget/BudgetProvider";
import { BudgetMeter } from "@/components/ui/BudgetMeter";
import { Button, buttonClasses } from "@/components/ui/Button";
import { formatNaira } from "@/lib/format";
import { useOrders } from "@/lib/orders";
import { formatNgPhone } from "@/lib/phone";
import { useStoredState } from "@/lib/useStoredState";
import { DemoNotice } from "./DemoNotice";
import { PaymentSheet, type PayMethod } from "./PaymentSheet";

const METHODS: {
  id: PayMethod;
  label: string;
  hint: string;
  icon: typeof CreditCard;
}[] = [
  {
    id: "card",
    label: "Card",
    hint: "Pay now with a debit card",
    icon: CreditCard,
  },
  {
    id: "transfer",
    label: "Bank transfer",
    hint: "Send from your bank app",
    icon: Landmark,
  },
];

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-card bg-white p-3.5 shadow-card md:p-4">
      <h2 className="text-[15px] font-extrabold text-ink">{title}</h2>
      <div className="mt-3 flex flex-col gap-3">{children}</div>
    </section>
  );
}

function Field({
  id,
  label,
  optional,
  error,
  children,
}: {
  id: string;
  label: string;
  optional?: boolean;
  error?: string | null;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-semibold text-ink">
        {label}{" "}
        {optional && (
          <span className="font-medium text-ink-muted">(optional)</span>
        )}
      </label>
      {children}
      {error && (
        <p
          id={`${id}-error`}
          className="text-xs font-semibold text-warning-700"
        >
          {error}
        </p>
      )}
    </div>
  );
}

const inputClass = (bad: boolean) =>
  `h-12 w-full rounded-control border bg-white px-3 text-[15px] font-medium text-ink placeholder:text-neutral-500 focus:border-primary-600 focus:outline-none ${
    bad ? "border-warning-700" : "border-neutral-300"
  }`;

export function CheckoutScreen() {
  const { ready, removeKitchen, clearPromo, promo } = useBasket();
  const { budget } = useBudget();
  const { area, openPicker } = useArea();
  const { phone, signedIn, openSignIn } = useAuth();
  const { groups: kitchens } = useBasketSummary();
  const { addOrder } = useOrders();
  const router = useRouter();

  // One kitchen per order: `?kitchen=<id>` picks it (a lone kitchen is picked automatically).
  const kitchenId = useSearchParams().get("kitchen");
  const group = kitchenId
    ? kitchens.find((g) => g.vendorId === kitchenId)
    : kitchens.length === 1
      ? kitchens[0]
      : undefined;
  const groups = group ? [group] : [];
  const {
    itemsTotal = 0,
    charge: delivery = 0,
    discount = 0,
    service = 0,
    total = 0,
    blocked = false,
    needsAddress = false,
  } = group ?? {};
  /** Kitchens still in the basket once this one is paid. */
  const otherKitchens = kitchens.length - (group ? 1 : 0);

  const [street, setStreet] = useStoredState("bestie.street", "");
  const [note, setNote] = useStoredState("bestie.riderNote", "");
  const [method, setMethod] = useState<PayMethod>("card");
  const [showErrors, setShowErrors] = useState(false);
  const [payOpen, setPayOpen] = useState(false);
  /** What was being paid for when the sheet opened (the basket changes underneath once it's paid). */
  const [payTarget, setPayTarget] = useState<{
    vendorId: string;
    usedPromo: boolean;
  } | null>(null);

  const count = group?.count ?? 0;
  const deliveryGroups = groups.filter((g) => g.choice === "delivery");
  const pickupGroups = groups.filter((g) => g.choice === "pickup");
  const over = budget !== null && total > budget;

  const errors = {
    area:
      needsAddress && !area
        ? "Choose your area so we know where to deliver."
        : null,
    street:
      needsAddress && !(street ?? "").trim()
        ? "Add a street, house number or landmark."
        : null,
  };
  const hasErrors = Boolean(errors.area || errors.street);

  function placeOrder() {
    setShowErrors(true);
    if (hasErrors) {
      document
        .getElementById(errors.area ? "delivery-area" : "delivery-street")
        ?.focus();
      return;
    }
    const begin = () => {
      setPayTarget({ vendorId: group!.vendorId, usedPromo: discount > 0 });
      setPayOpen(true);
    };
    if (signedIn) begin();
    else openSignIn(begin);
  }

  if (!ready) {
    return (
      <div aria-hidden className="flex flex-col gap-3">
        <div className="h-8 w-40 animate-pulse rounded-tag bg-cream-200" />
        <div className="h-64 animate-pulse rounded-card bg-cream-200" />
      </div>
    );
  }

  // Nothing to check out (empty, or just paid and cleared). The payment sheet below is the SAME
  // element in both cases, so it keeps its state (e.g. showing "Order placed") when the basket clears.
  const emptyCard = (
    <div className="flex min-h-[50dvh] flex-col items-center justify-center rounded-box bg-white px-6 py-10 text-center shadow-card">
      <h1 className="text-2xl font-extrabold tracking-tight text-ink">
        Nothing to check out
      </h1>
      <p className="mt-1.5 max-w-xs text-[15px] text-balance text-ink-muted">
        {kitchens.length > 0
          ? "Pick a kitchen from your basket to check out."
          : "Add a meal to your basket first."}
      </p>
      <Link
        href={kitchens.length > 0 ? "/basket" : "/"}
        className={`${buttonClasses({ size: "lg" })} mt-6`}
      >
        {kitchens.length > 0 ? "Back to basket" : "Browse meals"}
      </Link>
    </div>
  );

  const placeLabel = `Place order · ${formatNaira(total)}`;
  const action = blocked ? (
    <Link
      href="/basket"
      className={buttonClasses({ size: "lg", fullWidth: true })}
    >
      Fix your basket first
    </Link>
  ) : (
    <Button size="lg" fullWidth onClick={placeOrder}>
      {placeLabel}
    </Button>
  );

  const page = (
    <div className="pb-28 md:pb-10">
      <Link
        href="/basket"
        className="-ml-1 inline-flex items-center gap-0.5 rounded-control py-1 pr-2 text-sm font-bold text-ink-muted focus-visible:outline-2 focus-visible:outline-primary-600"
      >
        <ChevronLeft aria-hidden className="size-5" />
        Basket
      </Link>
      <h1 className="mt-1 text-[22px] font-extrabold tracking-tight text-ink md:text-3xl">
        Checkout
      </h1>
      <p className="mt-0.5 text-sm text-ink-muted">
        {count} {count === 1 ? "item" : "items"} from {group?.name}
        {otherKitchens > 0 &&
          `. Your other ${otherKitchens === 1 ? "kitchen stays" : `${otherKitchens} kitchens stay`} in the basket until you pay for them.`}
      </p>
      <DemoNotice className="mt-3" />

      <div className="mt-4 grid gap-4 lg:grid-cols-[1fr_380px] lg:items-start">
        <div className="flex flex-col gap-4 lg:col-start-1 lg:row-start-1">
          {deliveryGroups.length > 0 && (
            <Section title="Delivery details">
              <div className="flex items-start gap-3 rounded-control bg-cream-100 p-3">
                <MapPin
                  aria-hidden
                  className="mt-0.5 size-5 shrink-0 text-ink-muted"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-medium text-ink-muted">
                    Delivering to
                  </p>
                  <p
                    id="delivery-area"
                    tabIndex={-1}
                    className="truncate text-[15px] font-extrabold text-ink focus:outline-none"
                  >
                    {area?.name ?? "No area chosen"}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={openPicker}
                  className="shrink-0 rounded-control px-2 py-1.5 text-sm font-extrabold text-primary-700 focus-visible:outline-2 focus-visible:outline-primary-600"
                >
                  {area ? "Change" : "Choose"}
                </button>
              </div>
              {showErrors && errors.area && (
                <p className="-mt-1.5 text-xs font-semibold text-warning-700">
                  {errors.area}
                </p>
              )}

              <Field
                id="delivery-street"
                label="Street, house number or landmark"
                error={showErrors ? errors.street : null}
              >
                <input
                  id="delivery-street"
                  value={street ?? ""}
                  onChange={(e) => setStreet(e.target.value)}
                  autoComplete="street-address"
                  placeholder="e.g. 12 Ogui Road, near the market"
                  aria-invalid={showErrors && errors.street ? true : undefined}
                  aria-describedby={
                    showErrors && errors.street
                      ? "delivery-street-error"
                      : undefined
                  }
                  className={inputClass(showErrors && Boolean(errors.street))}
                />
              </Field>
              <Field id="delivery-note" label="Note for the rider" optional>
                <input
                  id="delivery-note"
                  value={note ?? ""}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="e.g. Call when you reach the gate"
                  className={inputClass(false)}
                />
              </Field>

              <ul className="flex flex-col gap-1 text-sm text-ink-muted">
                {deliveryGroups.map((g) => (
                  <li key={g.vendorId}>
                    <span className="font-bold text-ink">{g.name}</span> ·
                    delivery in about {g.etaMinutes ?? 30} min
                  </li>
                ))}
              </ul>
            </Section>
          )}

          {pickupGroups.length > 0 && (
            <Section title="Pickup">
              <ul className="flex flex-col gap-2.5">
                {pickupGroups.map((g) => (
                  <li key={g.vendorId} className="flex items-start gap-3">
                    <Store
                      aria-hidden
                      className="mt-0.5 size-5 shrink-0 text-ink-muted"
                    />
                    <div className="min-w-0">
                      <p className="text-[15px] font-extrabold text-ink">
                        {g.name}
                      </p>
                      <p className="text-sm text-ink-muted">
                        Collect it from the kitchen
                        {g.areaName ? ` in ${g.areaName}` : ""}.
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </Section>
          )}

          <Section title="Contact">
            <div className="flex items-start gap-3">
              <Phone
                aria-hidden
                className="mt-0.5 size-5 shrink-0 text-ink-muted"
              />
              <p className="text-sm text-ink-muted">
                {signedIn && phone ? (
                  <>
                    Order updates go to{" "}
                    <span className="font-extrabold text-ink tabular-nums">
                      {formatNgPhone(phone)}
                    </span>
                    .
                  </>
                ) : (
                  "You'll sign in with your phone number when you place the order. Your basket is kept."
                )}
              </p>
            </div>
          </Section>

          <Section title="Pay with">
            <div
              role="radiogroup"
              aria-label="Payment method"
              className="grid gap-2 sm:grid-cols-2"
            >
              {METHODS.map(({ id, label, hint, icon: Icon }) => {
                const selected = method === id;
                return (
                  <label
                    key={id}
                    className={`flex cursor-pointer items-center gap-3 rounded-control border p-3 transition has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-primary-600 ${
                      selected
                        ? "border-primary-600 bg-primary-alpha-10"
                        : "border-neutral-300 bg-white"
                    }`}
                  >
                    <input
                      type="radio"
                      name="pay-method"
                      value={id}
                      checked={selected}
                      onChange={() => setMethod(id)}
                      className="sr-only"
                    />
                    <Icon
                      aria-hidden
                      className={`size-5 shrink-0 ${selected ? "text-primary-700" : "text-ink-muted"}`}
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block text-[15px] font-extrabold text-ink">
                        {label}
                      </span>
                      <span className="block text-xs text-ink-muted">
                        {hint}
                      </span>
                    </span>
                    <span
                      aria-hidden
                      className={`flex size-5 shrink-0 items-center justify-center rounded-full border-2 ${selected ? "border-primary-600" : "border-neutral-400"}`}
                    >
                      {selected && (
                        <span className="size-2.5 rounded-full bg-primary-600" />
                      )}
                    </span>
                  </label>
                );
              })}
            </div>
          </Section>
        </div>

        <aside
          aria-label="Order summary"
          className="flex flex-col gap-4 lg:sticky lg:top-20 lg:col-start-2 lg:row-start-1"
        >
          {budget !== null && (
            <section
              aria-label="Budget"
              className="rounded-card bg-white p-3.5 shadow-card"
            >
              <BudgetMeter spent={total} budget={budget} />
            </section>
          )}
          <section
            aria-label="What you'll pay"
            className="rounded-card bg-white p-3.5 shadow-card md:p-4"
          >
            <div className="flex items-baseline justify-between">
              <h2 className="text-[15px] font-extrabold text-ink">
                What you&apos;ll pay
              </h2>
              <Link
                href="/basket"
                className="text-sm font-extrabold text-primary-700 focus-visible:outline-2 focus-visible:outline-primary-600"
              >
                Back to basket
              </Link>
            </div>
            <dl className="mt-3 flex flex-col gap-1.5">
              <SummaryRow
                label={`Items (${count})`}
                value={formatNaira(itemsTotal)}
              />
              <SummaryRow
                label="Delivery"
                value={delivery === 0 ? "Free" : formatNaira(delivery)}
              />
              <SummaryRow label="Service fee" value={formatNaira(service)} />
              {discount > 0 && (
                <SummaryRow
                  label={`Discount (${promo})`}
                  value={`−${formatNaira(discount)}`}
                  tone="good"
                />
              )}
              <div className="my-1 border-t border-cream-200" />
              <SummaryRow label="Total" value={formatNaira(total)} strong />
            </dl>
            <p className="mt-3 text-xs text-ink-muted">
              No hidden fees. This is everything you&apos;ll be charged.
            </p>
            <div className="mt-4 hidden md:block">{action}</div>
          </section>
        </aside>
      </div>

      {/* Phones: sticky total + button just above the tab bar. */}
      <div className="fixed inset-x-0 bottom-[calc(4rem+env(safe-area-inset-bottom))] z-30 border-t border-cream-200 bg-white px-4 py-3 md:hidden">
        <div className="mx-auto flex max-w-md items-center gap-3">
          <div className="shrink-0">
            <p className="text-lg leading-none font-extrabold text-ink tabular-nums">
              {formatNaira(total)}
            </p>
            <p
              className={`mt-1 text-xs font-bold tabular-nums ${over ? "text-warning-700" : "text-ink-muted"}`}
            >
              {budget === null
                ? "all-in"
                : over
                  ? `⚠ ${formatNaira(total - budget)} over`
                  : `${formatNaira(budget - total)} left`}
            </p>
          </div>
          <div className="min-w-0 flex-1">
            {blocked ? (
              action
            ) : (
              <Button size="lg" fullWidth onClick={placeOrder}>
                Place order
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {groups.length === 0 ? emptyCard : page}
      <PaymentSheet
        open={payOpen}
        onClose={() => setPayOpen(false)}
        method={method}
        total={total}
        groups={groups}
        moreInBasket={otherKitchens}
        onDismissPaid={(no) => router.push(`/orders/${no}`)}
        onPaid={(orderNo) => {
          if (group) {
            addOrder({
              id: orderNo,
              vendorId: group.vendorId,
              vendorName: group.name,
              placedAt: Date.now(),
              fulfilment: group.choice,
              etaMinutes: group.etaMinutes ?? 30,
              area: group.choice === "delivery" ? area?.name : group.areaName,
              street:
                group.choice === "delivery" ? (street ?? "").trim() : undefined,
              note:
                group.choice === "delivery"
                  ? (note ?? "").trim() || undefined
                  : undefined,
              method,
              lines: group.lines.map((l) => ({
                dishId: l.dish.id,
                name: l.dish.name,
                qty: l.qty,
                price: l.unit,
                options: l.summary,
                imageUrl: l.dish.imageUrl,
                category: l.dish.category,
              })),
              itemsTotal: group.itemsTotal,
              delivery: group.charge,
              service: group.service,
              discount: group.discount,
              total: group.total,
            });
          }
          // Only this kitchen's order is done; other kitchens stay in the basket.
          if (payTarget) removeKitchen(payTarget.vendorId);
          if (payTarget?.usedPromo) clearPromo();
        }}
      />
    </>
  );
}
