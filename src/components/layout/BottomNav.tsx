"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAV_ITEMS, isActive } from "./nav-items";

/**
 * Mobile tab bar: fixed to the bottom edge, full width, thin top border (a floating rounded
 * version was tried and rejected). Bottom padding keeps it clear of the iPhone home indicator.
 * Hidden from md up.
 */
export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-cream-200 bg-white pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      <ul className="mx-auto grid max-w-md grid-cols-5">
        {NAV_ITEMS.map(({ href, label, icon, activeIcon }) => {
          const active = isActive(pathname, href);
          const Icon = active && activeIcon ? activeIcon : icon;
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={`flex h-16 flex-col items-center justify-center gap-1 text-[11.5px] font-bold transition-colors focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-primary-600 ${
                  active ? "text-primary-600" : "text-ink-muted hover:text-ink"
                }`}
              >
                <Icon aria-hidden className="size-[22px]" strokeWidth={active ? 2.4 : 1.8} />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
