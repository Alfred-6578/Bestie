"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronsLeft, ChevronsRight } from "lucide-react";
import { LogoMark } from "@/components/brand/Logo";
import { SIDEBAR_ITEMS, isActive } from "./nav-items";
import { SidebarPromo } from "./SidebarPromo";

/**
 * Desktop sidebar: flat white panel attached to the left edge, full height, thin right border.
 * (A floating rounded version was tried first and rejected.)
 *  - lg and up: 240px wide with labels and the first-order promo card.
 * Sign in lives in the top bar (TopNav), not here.
 *  - md to lg: 76px icon rail that expands over the content on hover or keyboard focus
 *    (gains a shadow only while expanded, so it reads as an overlay).
 *  - below md: hidden (mobile uses the bottom tab bar).
 * Labels stay readable to screen readers at every size via aria-label on each link.
 */
export function Sidebar({ collapsed = false, onToggle }: { collapsed?: boolean; onToggle?: () => void }) {
  const pathname = usePathname();

  // Shown on lg; on the md rail only while the sidebar is hovered or has focus.
  const label = `truncate whitespace-nowrap md:max-lg:hidden md:max-lg:group-hover:inline md:max-lg:group-focus-within:inline ${collapsed ? "lg:hidden" : "lg:inline"}`;

  return (
    <aside
      aria-label="Sidebar"
      className={`group fixed inset-y-0 left-0 z-50 hidden w-19 flex-col overflow-hidden border-r border-cream-200 bg-white px-3 pt-4 pb-5 transition-[width,box-shadow] duration-200 ease-out md:flex md:max-lg:hover:w-60 md:max-lg:hover:shadow-float md:max-lg:focus-within:w-60 md:max-lg:focus-within:shadow-float ${collapsed ? "lg:w-19" : "lg:w-60"} lg:overflow-y-auto`}
    >
      {/* lg and up: the logo is the collapse / expand button. Below lg the sidebar can't collapse, so it is the Home link. */}
      <Link
        href="/home"
        aria-label="Bestyy home"
        className="flex h-12 items-center gap-2.5 rounded-control px-2 focus-visible:outline-2 focus-visible:outline-primary-600 lg:hidden"
      >
        <LogoMark size={36} />
        <span className={`text-xl font-extrabold tracking-tight text-ink ${label}`}>Bestyy</span>
      </Link>
      {onToggle && (
        <button
          type="button"
          onClick={onToggle}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          aria-expanded={!collapsed}
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          className="hidden h-12 items-center gap-2.5 rounded-control px-2 focus-visible:outline-2 focus-visible:outline-primary-600 lg:flex"
        >
          <LogoMark size={36} />
          {!collapsed && <span className="text-xl font-extrabold tracking-tight text-ink">Bestyy</span>}
        </button>
      )}

      <nav aria-label="Main" className="mt-6">
        <ul className="flex flex-col gap-1">
          {SIDEBAR_ITEMS.map(({ href, label: text, icon, activeIcon }) => {
            const active = isActive(pathname, href);
            const Icon = active && activeIcon ? activeIcon : icon;
            return (
              <li key={href}>
                <Link
                  href={href}
                  aria-label={text}
                  title={collapsed ? text : undefined}
                  aria-current={active ? "page" : undefined}
                  className={`flex h-12 items-center gap-3 rounded-control px-3 text-[15px] font-bold transition focus-visible:outline-2 focus-visible:outline-primary-600 ${
                    active ? "bg-primary-alpha-10 text-primary-600" : "text-ink-muted hover:text-ink"
                  }`}
                >
                  <Icon aria-hidden className="size-[22px] shrink-0" strokeWidth={active ? 2.4 : 1.8} />
                  <span className={label}>{text}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Pushed to the bottom of the sidebar. */}
      <div className={`mt-auto pt-6 ${collapsed ? "lg:hidden" : ""}`}>
        <SidebarPromo />
      </div>
    </aside>
  );
}
