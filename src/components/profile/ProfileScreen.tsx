"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { ChevronRight, MapPin, MessageCircle, ReceiptText, ShoppingBag, UserRound } from "lucide-react";
import { useArea } from "@/components/area/AreaProvider";
import { useAuth } from "@/components/auth/AuthProvider";
import { useBasket } from "@/components/basket/BasketProvider";
import { Button } from "@/components/ui/Button";
import { useChats } from "@/lib/chats";
import { orderProgress, useOrders } from "@/lib/orders";
import { formatNgPhone } from "@/lib/phone";
import { useNow } from "@/lib/useNow";
import { useStoredState } from "@/lib/useStoredState";

const inputClass =
  "h-12 w-full rounded-control border border-neutral-300 bg-white px-3 text-[15px] font-medium text-ink placeholder:text-neutral-500 focus:border-primary-600 focus:outline-none";

function Card({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) {
  return (
    <section className="rounded-card bg-white p-3.5 shadow-card md:p-4">
      <h2 className="text-[15px] font-extrabold text-ink">{title}</h2>
      {hint && <p className="mt-0.5 text-[13px] text-ink-muted">{hint}</p>}
      <div className="mt-3 flex flex-col gap-3">{children}</div>
    </section>
  );
}

function Field({ id, label, optional, children }: { id: string; label: string; optional?: boolean; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-semibold text-ink">
        {label} {optional && <span className="font-medium text-ink-muted">(optional)</span>}
      </label>
      {children}
    </div>
  );
}

function LinkRow({ href, icon: Icon, label, detail }: { href: string; icon: typeof ReceiptText; label: string; detail?: string }) {
  return (
    <li>
      <Link
        href={href}
        className="flex min-h-14 items-center gap-3 rounded-control px-1 py-2 transition-colors hover:bg-cream-100 focus-visible:outline-2 focus-visible:outline-primary-600"
      >
        <span aria-hidden className="flex size-10 shrink-0 items-center justify-center rounded-full bg-cream-200 text-ink">
          <Icon className="size-5" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-[15px] font-extrabold text-ink">{label}</span>
          {detail && <span className="block truncate text-[13px] text-ink-muted">{detail}</span>}
        </span>
        <ChevronRight aria-hidden className="size-5 shrink-0 text-ink-muted" />
      </Link>
    </li>
  );
}

/** Account page. Signed out: a sign-in prompt. Signed in: who you are, where food goes, and shortcuts. All mock/on-device. */
export function ProfileScreen() {
  const { signedIn, phone, openSignIn, signOut } = useAuth();
  const { area, openPicker } = useArea();
  const { orders } = useOrders();
  const { chats } = useChats();
  const { count } = useBasket();
  const now = useNow();
  const [name, setName] = useStoredState("bestie.name", "");
  const [street, setStreet] = useStoredState("bestie.street", "");
  const [note, setNote] = useStoredState("bestie.riderNote", "");

  if (!signedIn) {
    return (
      <div className="mx-auto flex min-h-[60dvh] max-w-3xl flex-col items-center justify-center rounded-box bg-white px-6 py-10 text-center shadow-card">
        <span aria-hidden className="flex size-24 items-center justify-center rounded-full bg-cream-200 text-ink-muted md:size-28">
          <UserRound className="size-10 md:size-12" strokeWidth={1.5} />
        </span>
        <h1 className="mt-5 text-2xl font-extrabold tracking-tight text-ink">Sign in to Bestie</h1>
        <p className="mt-1.5 max-w-xs text-[15px] text-balance text-ink-muted">
          Follow your orders, keep your delivery address and check out faster. You only need your phone number.
        </p>
        <div className="mt-6">
          <Button size="lg" onClick={() => openSignIn()}>
            Sign in
          </Button>
        </div>
      </div>
    );
  }

  const inProgress = now === null ? 0 : orders.filter((o) => !orderProgress(o, now).finished).length;
  const first = (name ?? "").trim().split(/\s+/)[0];
  const initial = first ? first[0].toUpperCase() : null;

  return (
    <div className="mx-auto max-w-3xl pb-6 md:pb-10 lg:max-w-none">
      <h1 className="text-[22px] font-extrabold tracking-tight text-ink md:text-3xl">{first ? `Hi, ${first}` : "Your profile"}</h1>

      <div className="mt-4 lg:grid lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start lg:gap-8">
        <div className="flex flex-col gap-4">
          <Card title="Account">
            <div className="flex items-center gap-3">
              <span aria-hidden className="flex size-14 shrink-0 items-center justify-center rounded-full bg-primary-900 text-xl font-extrabold text-white">
                {initial ?? <UserRound className="size-6" />}
              </span>
              <div className="min-w-0">
                <p className="text-[13px] font-medium text-ink-muted">Phone number</p>
                <p className="text-[17px] font-extrabold text-ink tabular-nums">{phone ? formatNgPhone(phone) : ""}</p>
              </div>
            </div>
            <Field id="profile-name" label="Your name" optional>
              <input
                id="profile-name"
                value={name ?? ""}
                onChange={(e) => setName(e.target.value)}
                autoComplete="given-name"
                maxLength={40}
                placeholder="What should riders call you?"
                className={inputClass}
              />
            </Field>
          </Card>

          <Card title="Delivery details" hint="Used at checkout. Saved on this device.">
            <button
              type="button"
              onClick={openPicker}
              className="flex h-12 items-center gap-2.5 rounded-control border border-neutral-300 bg-white px-3 text-left text-[15px] font-medium text-ink focus-visible:outline-2 focus-visible:outline-primary-600"
            >
              <MapPin aria-hidden className="size-5 shrink-0 text-ink-muted" />
              <span className="min-w-0 flex-1 truncate">{area?.name ?? "Choose your area"}</span>
              <span className="text-[13px] font-extrabold text-primary-700">Change</span>
            </button>
            <Field id="profile-street" label="Street, house number or landmark">
              <input
                id="profile-street"
                value={street ?? ""}
                onChange={(e) => setStreet(e.target.value)}
                autoComplete="street-address"
                placeholder="e.g. 12 Ogui Road, near the market"
                className={inputClass}
              />
            </Field>
            <Field id="profile-note" label="Note for the rider" optional>
              <input
                id="profile-note"
                value={note ?? ""}
                onChange={(e) => setNote(e.target.value)}
                placeholder="e.g. Call when you reach the gate"
                className={inputClass}
              />
            </Field>
          </Card>
        </div>

        <div className="mt-4 flex flex-col gap-4 lg:mt-0 lg:sticky lg:top-20">
          <section aria-label="Shortcuts" className="rounded-card bg-white p-2 shadow-card">
            <ul className="flex flex-col">
              <LinkRow href="/orders" icon={ReceiptText} label="Your orders" detail={inProgress > 0 ? `${inProgress} in progress` : orders.length ? `${orders.length} past` : "None yet"} />
              <LinkRow href="/chat" icon={MessageCircle} label="Bestie chats" detail={chats.length ? `${chats.length} saved` : "Ask for food by budget"} />
              <LinkRow href="/basket" icon={ShoppingBag} label="Basket" detail={count ? `${count} ${count === 1 ? "item" : "items"}` : "Empty"} />
            </ul>
          </section>

          <Button variant="secondary" size="lg" fullWidth onClick={signOut}>
            Sign out
          </Button>
          <p className="text-center text-xs text-ink-muted">
            Signing out keeps your basket.{" "}
            <Link href="/credits" className="font-bold underline-offset-2 hover:underline">
              Photo credits
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
