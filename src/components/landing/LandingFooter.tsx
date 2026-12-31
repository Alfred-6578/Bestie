import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { LogoMark } from "@/components/brand/Logo";
import { DrawnUnderline } from "./DrawnUnderline";
import { Reveal } from "./Reveal";

/**
 * Closing call to action plus the footer links. Placeholders: the Coupons link (no coupons page yet,
 * same as in the navbar) and the "partners" links, which jump to the Work with Bestyy section until
 * real sign-up pages exist. No social links, contact details or Terms/Privacy yet: add them when they exist.
 */
const COLUMNS = [
  {
    title: "Order",
    links: [
      { label: "Eat", href: "/browse?type=eat" },
      { label: "Shop", href: "/browse?type=shop" },
      { label: "Stay", href: "/browse?type=stay" },
      { label: "Watch", href: "/browse?type=watch" },
      { label: "Coupons", href: "#coupons" }, // placeholder, same as the navbar
    ],
  },
  {
    title: "Work with us",
    links: [
      { label: "Sell on Bestyy", href: "#partners" },
      { label: "Ride with Bestyy", href: "#partners" },
    ],
  },
  {
    title: "Help",
    links: [
      { label: "Help page", href: "/help" },
      { label: "Questions", href: "#faq" },
      { label: "About Bestyy", href: "/about" },
    ],
  },
];

const LINK = "inline-flex min-h-11 items-center text-base text-white/85 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";

function FooterLinks({ col }: { col: (typeof COLUMNS)[number] }) {
  return (
    <>
      <p className="text-sm font-bold tracking-widest text-bz-aqua uppercase">{col.title}</p>
      <ul className="mt-3">
        {col.links.map((l) => (
          <li key={l.label}>
            <Link href={l.href} className={LINK}>
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}

export function LandingFooter() {
  return (
    <footer className="bg-bz-ink text-white">
      <div className="mx-auto max-w-[120rem] px-[clamp(1rem,4vw,3.75rem)]">
        {/* closing call to action */}
        <Reveal>
          <div className="flex flex-col items-start gap-8 border-b border-white/15 py-16 md:py-24 lg:flex-row lg:items-end lg:justify-between">
            <h2 className="font-display max-w-3xl text-5xl leading-[0.98] font-extrabold tracking-[-0.02em] text-balance sm:text-6xl lg:text-7xl">
              Let your{" "}
              <span className="relative inline-block text-bz-aqua">
                Bestyy
                <DrawnUnderline />
              </span>{" "}
              handle it.
            </h2>
            <div className="w-full lg:w-auto">
              <p className="mb-5 max-w-sm text-lg leading-relaxed text-white/85">Food, groceries, stays and cinema. Ordered in one place.</p>
              <Link
                href="/browse"
                className="inline-flex h-14 w-full items-center justify-center gap-2 rounded-md bg-white px-8 text-lg font-bold text-bz-ink transition-transform duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white active:scale-[0.97] sm:w-auto"
              >
                Order now
                <ArrowRight aria-hidden className="size-5" />
              </Link>
            </div>
          </div>
        </Reveal>

        {/* links */}
        <div className="grid grid-cols-2 gap-x-6 gap-y-8 py-10 md:py-12 lg:grid-cols-[1.4fr_1fr_1fr_1fr] lg:gap-x-10">
          <div className="col-span-2 lg:col-span-1">
            <Link href="/" aria-label="Bestyy home" className="inline-flex items-center gap-2.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">
              <LogoMark size={36} />
              <span className="font-display text-2xl font-extrabold tracking-tight">Bestyy</span>
            </Link>
            <p className="mt-4 max-w-xs text-base leading-relaxed text-white/75">Tell it your budget. It does the rest.</p>
          </div>

          {/* phone: Order on the left, Work with us and Help stacked on the right. desktop: three columns. */}
          <nav aria-label={COLUMNS[0].title}>
            <FooterLinks col={COLUMNS[0]} />
          </nav>
          <div className="space-y-8 lg:contents">
            {COLUMNS.slice(1).map((c) => (
              <nav key={c.title} aria-label={c.title}>
                <FooterLinks col={c} />
              </nav>
            ))}
          </div>
        </div>

        <div className="border-t border-white/15 py-6 text-sm text-white/70">© 2026 Bestyy. All rights reserved.</div>
      </div>
    </footer>
  );
}
