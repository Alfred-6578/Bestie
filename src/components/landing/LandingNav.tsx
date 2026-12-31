"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, BedDouble, Clapperboard, Menu, ShoppingBag, ShoppingBasket, Ticket, UtensilsCrossed, X } from "lucide-react";
import { LogoMark } from "@/components/brand/Logo";

// All four categories are live at launch, so none is marked "soon". They open the browse page with a `type`
// setting; the app does not use it yet (it only has food), so for now every link lands on the same page.
const LINKS = [
  { label: "Eat", href: "/browse?type=eat", Icon: UtensilsCrossed, hint: "Restaurants near you" },
  { label: "Shop", href: "/browse?type=shop", Icon: ShoppingBasket, hint: "Supermarkets and groceries" },
  { label: "Stay", href: "/browse?type=stay", Icon: BedDouble, hint: "Hotels, shortlets, Airbnbs" },
  { label: "Watch", href: "/browse?type=watch", Icon: Clapperboard, hint: "Cinema tickets" },
  // Coupons has no page yet; "#coupons" is a placeholder until we decide where it goes.
  { label: "Coupons", href: "#coupons", Icon: Ticket, hint: "Buy ahead, spend later" },
];

/**
 * Landing navbar. Sits flat on the page at the top, then picks up a white background and a hairline
 * once you scroll. The CTA is deep teal with white text (6.4:1). Hover never changes a button's
 * background (project rule); links get an underline that draws in, buttons get a press scale.
 * Phones: the links fold into a panel under the bar.
 */
export function LandingNav() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const solid = scrolled || open;
  // Over the deep green hero (not scrolled, menu closed) the bar uses light text.
  const onDark = !solid;
  const ink = onDark ? "text-white" : "text-bz-ink";
  const focus = onDark ? "focus-visible:outline-white" : "focus-visible:outline-bz-deep";

  return (
    <header
      className={`sticky top-0 z-50 transition-[background-color,box-shadow] duration-300 ${
        solid ? "bg-white/95 shadow-[0_1px_0_rgb(6_48_42/0.08)] backdrop-blur" : "bg-transparent"
      }`}
    >
      <nav aria-label="Main" className="mx-auto grid h-16 max-w-[120rem] grid-cols-[2.75rem_1fr_2.75rem] items-center gap-4 px-[clamp(1rem,4vw,3.75rem)] md:flex md:h-[72px] md:justify-between">
      <button
        ref={toggleRef}
        type="button"
        aria-expanded={open}
        aria-controls="landing-menu"
        aria-label={open ? "Close menu" : "Open menu"}
        onClick={() => setOpen((o) => !o)}
        className={`inline-flex size-11 items-center justify-center rounded-md ${ink} focus-visible:outline-2 ${focus} justify-self-start -ml-2 md:hidden`}
      >
        {open ? <X aria-hidden className="size-6" /> : <Menu aria-hidden className="size-6" />}
      </button>
        <Link href="/" aria-label="Bestyy home" className={`group inline-flex items-center gap-2 justify-self-center rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 ${focus}`}>
          <span className="transition-transform duration-300 ease-out group-hover:-rotate-12 motion-reduce:transition-none">
            <LogoMark size={32} />
          </span>
          <span className={`font-display text-[22px] font-extrabold tracking-tight ${ink}`}>Bestyy</span>
        </Link>

        <ul className="hidden items-center gap-1 md:flex">
          {LINKS.map((l) => (
            <li key={l.href}>
              <Link
                href={l.href}
                className={`group relative inline-block rounded-md px-3.5 py-2 text-[15px] font-semibold ${ink} focus-visible:outline-2 ${focus}`}
              >
                {l.label}
                <span
                  aria-hidden
                  className={`absolute inset-x-3.5 bottom-1 h-0.5 origin-left scale-x-0 rounded-full ${onDark ? "bg-bz-aqua" : "bg-bz-core"} transition-transform duration-300 ease-out group-hover:scale-x-100 group-focus-visible:scale-x-100 motion-reduce:transition-none`}
                />
              </Link>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-2">
          <Link
            href="/home"
            className={`hidden h-11 items-center justify-center rounded-md px-5 md:inline-flex text-[15px] font-bold transition-transform duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 ${focus} active:scale-[0.97] ${onDark ? "bg-white text-bz-ink" : "bg-bz-deep text-white"}`}
          >
            Order now
          </Link>
          {/* Phones only: plain bag icon at the right edge (mirrors the menu button) with an empty-basket badge. Goes to the app for now. */}
          <Link
            href="/home"
            aria-label="Basket, empty. Order now"
            className={`relative -mr-2 inline-flex size-11 items-center justify-center rounded-md ${ink} transition-transform duration-150 focus-visible:outline-2 ${focus} active:scale-[0.92] md:hidden`}
          >
            <ShoppingBag aria-hidden className="size-6" />
            <span aria-hidden className={`absolute top-1 right-0.5 flex size-[18px] items-center justify-center rounded-full text-[11px] font-bold ${onDark ? "bg-white text-bz-ink" : "bg-bz-deep text-white"}`}>0</span>
          </Link>
        </div>
      </nav>

      {/* Phone menu: a full-height sheet under the bar. Links fade up one after another. */}
      <div
        id="landing-menu"
        inert={!open}
        className={`absolute inset-x-0 top-full flex h-[calc(100dvh-4rem)] flex-col bg-white px-4 pb-6 transition-opacity duration-200 motion-reduce:transition-none md:hidden ${
          open ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      >
        <ul className="flex-1 overflow-y-auto pt-2">
          {LINKS.map(({ label, href, Icon, hint }, i) => (
            <li
              key={href}
              className={`transition-[opacity,transform] duration-300 ease-out motion-reduce:transition-none ${
                open ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0"
              }`}
              style={{ transitionDelay: open ? `${60 + i * 45}ms` : "0ms" }}
            >
              <Link href={href} onClick={() => setOpen(false)} className="flex items-center gap-4 border-b border-bz-ink/10 py-4 focus-visible:outline-2 focus-visible:outline-bz-deep">
                <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-bz-mint text-bz-deep">
                  <Icon aria-hidden className="size-6" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="font-display block text-2xl font-extrabold leading-tight">{label}</span>
                  <span className="block text-sm text-bz-ink/70">{hint}</span>
                </span>
                <ArrowRight aria-hidden className="size-5 shrink-0 text-bz-deep" />
              </Link>
            </li>
          ))}
        </ul>
        <div className="pt-4">
          <Link href="/home" className="inline-flex h-13 w-full items-center justify-center rounded-md bg-bz-deep text-base font-bold text-white active:scale-[0.98]">
            Order now
          </Link>
        </div>
      </div>
    </header>
  );
}
