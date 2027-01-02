"use client";

import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Check, Copy } from "lucide-react";
import type { Group } from "@/components/basket/useBasketSummary";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { Button, buttonClasses } from "@/components/ui/Button";
import { formatNaira } from "@/lib/format";

import { DemoNotice } from "./DemoNotice";

export type PayMethod = "card" | "transfer";

type Step = "transfer" | "processing" | "success";

/** MOCK bank details. The real virtual account comes from the payment provider per order. */
const TRANSFER = {
  bank: "Wema Bank",
  name: "Bestyy Payments",
  number: "0123456789",
};

/**
 * Payment, all MOCK (no provider yet): card → processing → success; bank transfer → account details →
 * "I've sent it" → processing → success. Failure/retry states come with the payment integration.
 * Can't be closed while processing, so nobody double-pays by dismissing it.
 */
export function PaymentSheet({
  open,
  onClose,
  method,
  total,
  groups,
  moreInBasket = 0,
  onPaid,
  onDismissPaid,
}: {
  open: boolean;
  onClose: () => void;
  method: PayMethod;
  total: number;
  /** Snapshot taken when the sheet opens (the basket is cleared once payment succeeds). */
  groups: Group[];
  /** Other kitchens still waiting in the basket (shown as a next step after paying). */
  moreInBasket?: number;
  /** Called once, when payment succeeds, with the new order number. */
  onPaid: (orderNo: string) => void;
  /** Sheet closed (X, backdrop, Esc) after a successful payment, not via one of its buttons. */
  onDismissPaid?: (orderNo: string) => void;
}) {
  const [step, setStep] = useState<Step>("processing");
  const [orderNo, setOrderNo] = useState("");
  const [shown, setShown] = useState<{ groups: Group[]; total: number }>({
    groups: [],
    total: 0,
  });
  const [copied, setCopied] = useState(false);
  // Always call the newest onPaid (the timer below outlives the render that started it).
  const onPaidRef = useRef(onPaid);
  const orderNoRef = useRef("");
  useLayoutEffect(() => {
    onPaidRef.current = onPaid;
  });

  // Start fresh each time the sheet opens.
  useEffect(() => {
    if (!open) return;
    /* eslint-disable react-hooks/set-state-in-effect -- reset when the sheet opens */
    setStep(method === "transfer" ? "transfer" : "processing");
    const no = `BST-${Math.floor(10000 + Math.random() * 90000)}`;
    orderNoRef.current = no;
    setOrderNo(no);
    setShown({ groups, total });
    setCopied(false);
    /* eslint-enable react-hooks/set-state-in-effect */
    // Only on open: the basket changes underneath once it is cleared on success.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, method]);

  // Processing → success after a short pretend wait, then clear the basket.
  useEffect(() => {
    if (!open || step !== "processing") return;
    const t = setTimeout(() => {
      setStep("success");
      onPaidRef.current(orderNoRef.current);
    }, 2200);
    return () => clearTimeout(t);
  }, [open, step]);

  const dismissible = step !== "processing";

  const title =
    step === "success"
      ? "Payment complete"
      : step === "transfer"
        ? "Pay by bank transfer"
        : "Payment";

  return (
    <BottomSheet
      open={open}
      onClose={() => {
        onClose();
        if (step === "success") onDismissPaid?.(orderNo);
      }}
      title={title}
      dismissible={dismissible}
      footer={
        step === "transfer" ? (
          <div className="flex flex-col gap-2">
            <Button fullWidth size="lg" onClick={() => setStep("processing")}>
              I&apos;ve sent the money
            </Button>
            <Button fullWidth variant="ghost" onClick={onClose}>
              Cancel
            </Button>
          </div>
        ) : step === "success" ? (
          <div className="flex flex-col gap-2">
            <Link
              href={`/orders/${orderNo}`}
              onClick={onClose}
              className={buttonClasses({ size: "lg", fullWidth: true })}
            >
              Track order
            </Link>
            {moreInBasket > 0 ? (
              <Link
                href="/basket"
                onClick={onClose}
                className={buttonClasses({ variant: "ghost", fullWidth: true })}
              >
                Check out your other{" "}
                {moreInBasket === 1 ? "kitchen" : `${moreInBasket} kitchens`}
              </Link>
            ) : (
              <Link
                href="/home"
                onClick={onClose}
                className={buttonClasses({ variant: "ghost", fullWidth: true })}
              >
                Back to Home
              </Link>
            )}
          </div>
        ) : undefined
      }
    >
      {step !== "transfer" && <DemoNotice className="mb-3" />}

      {step === "processing" && (
        <div
          className="flex flex-col items-center gap-4 py-10 text-center"
          role="status"
          aria-live="polite"
        >
          <span
            aria-hidden
            className="size-12 animate-spin rounded-full border-4 border-cream-200 border-t-primary-600"
          />
          <div>
            <p className="text-lg font-extrabold text-ink">
              {method === "card"
                ? "Confirming your card payment…"
                : "Waiting for your transfer…"}
            </p>
            <p className="mt-1 text-sm text-ink-muted">
              Please don&apos;t close this screen.
            </p>
          </div>
        </div>
      )}

      {step === "transfer" && (
        <div className="flex flex-col gap-4">
          <p className="text-sm text-ink-muted">
            Send exactly this amount to the account below from any bank app.
            It&apos;s for this order only.
          </p>
          <div className="rounded-card bg-cream-100 p-4">
            <p className="text-xs font-bold tracking-[0.04em] text-ink-muted uppercase">
              Amount
            </p>
            <p className="text-3xl font-extrabold tracking-tight text-ink tabular-nums">
              {formatNaira(shown.total)}
            </p>
            <dl className="mt-3 flex flex-col gap-1.5 text-sm">
              <div className="flex justify-between gap-3">
                <dt className="text-ink-muted">Bank</dt>
                <dd className="font-bold text-ink">{TRANSFER.bank}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-ink-muted">Account name</dt>
                <dd className="font-bold text-ink">{TRANSFER.name}</dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-ink-muted">Account number</dt>
                <dd className="flex items-center gap-2 font-extrabold text-ink tabular-nums">
                  {TRANSFER.number}
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard
                        ?.writeText(TRANSFER.number)
                        .catch(() => {});
                      setCopied(true);
                      setTimeout(() => setCopied(false), 1800);
                    }}
                    aria-label="Copy account number"
                    className="flex size-8 items-center justify-center rounded-control bg-white text-ink-muted shadow-card focus-visible:outline-2 focus-visible:outline-primary-600"
                  >
                    {copied ? (
                      <Check aria-hidden className="size-4 text-primary-600" />
                    ) : (
                      <Copy aria-hidden className="size-4" />
                    )}
                  </button>
                </dd>
              </div>
            </dl>
            <span aria-live="polite" className="sr-only">
              {copied ? "Copied" : ""}
            </span>
          </div>
          <p className="text-xs text-ink-muted">
            Demo mode: no real money moves. Tap &ldquo;I&apos;ve sent the
            money&rdquo; to continue.
          </p>
        </div>
      )}

      {step === "success" && (
        <div className="flex flex-col items-center gap-5 pt-4 pb-2 text-center">
          <span
            aria-hidden
            className="flex size-16 items-center justify-center rounded-full bg-bz-deep text-white"
          >
            <Check className="size-9" strokeWidth={3} />
          </span>
          <div>
            <h3 className="text-[22px] font-extrabold tracking-tight text-ink">
              Order placed
            </h3>
            <p className="mt-1 text-sm text-ink-muted">
              {orderNo} · {formatNaira(shown.total)} paid
            </p>
          </div>
          <ul className="w-full divide-y divide-cream-200 rounded-card border border-cream-200 text-left">
            {shown.groups.map((g) => (
              <li
                key={g.vendorId}
                className="flex items-start justify-between gap-3 p-3"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-extrabold text-ink">
                    {g.name}
                  </p>
                  <p className="text-xs text-ink-muted">
                    {g.lines.reduce((n, l) => n + l.qty, 0)}{" "}
                    {g.lines.reduce((n, l) => n + l.qty, 0) === 1
                      ? "item"
                      : "items"}
                  </p>
                </div>
                <p className="shrink-0 text-right text-xs font-bold text-ink">
                  {g.choice === "delivery"
                    ? `Delivery in about ${g.etaMinutes ?? 30} min`
                    : "Ready for pickup soon"}
                </p>
              </li>
            ))}
          </ul>
        </div>
      )}
    </BottomSheet>
  );
}
