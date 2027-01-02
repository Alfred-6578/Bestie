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
    const perks = [
      { icon: ReceiptText, title: "Follow every order", text: "See your rider and what's cooking, live." },
      { icon: MapPin, title: "Keep your address", text: "Set it once, skip the typing at checkout." },
      { icon: MessageCircle, title: "Pick up your chats", text: "Your Ask Bestyy conversations stay with you." },
    ];
    return (
      <div className="flex flex-col gap-4 lg:gap-6">
        <section className="flex flex-col items-center gap-5 rounded-box bg-white p-6 text-center shadow-card md:p-8 lg:flex-row lg:gap-6 lg:px-10 lg:py-9 lg:text-left">
          <span aria-hidden className="flex size-20 shrink-0 items-center justify-center rounded-full bg-accent-100 text-bz-deep lg:size-24">
            <UserRound className="size-9 lg:size-11" strokeWidth={1.5} />
          </span>
          <div className="min-w-0 flex-1">
            <h1 className="font-display text-3xl font-extrabold tracking-tight text-ink lg:text-4xl">Sign in to Bestyy</h1>
            <p className="mx-auto mt-2 max-w-sm text-[15px] text-balance text-ink-muted lg:mx-0 lg:max-w-none">
              All you need is your phone number. No password to remember.
            </p>
          </div>
          <Button size="lg" onClick={() => openSignIn()}>
            Sign in
          </Button>
        </section>
        <ul className="grid gap-4 md:grid-cols-3 lg:gap-6">
          {perks.map(({ icon: Icon, title, text }) => (
            <li key={title} className="flex items-center gap-4 rounded-card bg-white p-5 shadow-card md:flex-col md:items-start md:gap-4 lg:p-7">
              <span aria-hidden className="flex size-12 shrink-0 items-center justify-center rounded-full bg-accent-100 text-bz-deep">
                <Icon className="size-6" />
              </span>
              <span>
                <span className="block text-base font-extrabold text-ink">{title}</span>
                <span className="mt-1 block text-sm text-ink-muted">{text}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    );
  }

  const inProgress = now === null ? 0 : orders.filter((o) => !orderProgress(o, now).finished).length;
  const first = (name ?? "").trim().split(/\s+/)[0];
  const initial = first ? first[0].toUpperCase() : null;

  return (
    <div className="mx-auto max-w-3xl pb-6 md:pb-10 lg:max-w-none">
      <h1 className="font-display text-[26px] font-extrabold tracking-tight text-ink md:text-3xl">{first ? `Hi, ${first}` : "Your profile"}</h1>

      <div className="mt-4 lg:grid lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start lg:gap-8">
        <div className="flex flex-col gap-4">
          <Card title="Account">
            <div className="flex items-center gap-3">
              <span aria-hidden className="flex size-14 shrink-0 items-center justify-center rounded-full bg-bz-deep text-xl font-extrabold text-white">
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
              <LinkRow href="/chat" icon={MessageCircle} label="Bestyy chats" detail={chats.length ? `${chats.length} saved` : "Ask for food, stays, movies"} />
              <LinkRow href="/basket" icon={ShoppingBag} label="Basket" detail={count ? `${count} ${count === 1 ? "item" : "items"}` : "Empty"} />
            </ul>
          </section>

          <Button variant="secondary" size="lg" fullWidth onClick={signOut}>
            Sign out
          </Button>
          <p className="text-center text-xs text-ink-muted">
            Signing out keeps your basket.
          </p>
        </div>
      </div>
    </div>
  );
}
