import type { ComponentType, SVGProps } from "react";
import { MessageCircle, ReceiptText, Search, UserRound } from "lucide-react";
import { HomeFilledIcon, HomeOutlineIcon } from "./icons";

type Icon = ComponentType<SVGProps<SVGSVGElement> & { strokeWidth?: number }>;

export type NavItem = {
  href: string;
  label: string;
  icon: Icon;
  /** Optional different icon when the item is active (e.g. filled house for Home). */
  activeIcon?: Icon;
};

const HOME: NavItem = { href: "/", label: "Home", icon: HomeOutlineIcon, activeIcon: HomeFilledIcon };

/** Mobile bottom tabs. */
export const NAV_ITEMS: NavItem[] = [
  HOME,
  { href: "/browse", label: "Browse", icon: Search },
  { href: "/chat", label: "Ask Bestie", icon: MessageCircle },
  { href: "/orders", label: "Orders", icon: ReceiptText },
  { href: "/profile", label: "Profile", icon: UserRound },
];

/**
 * Desktop sidebar. "Ask Bestie" is in both navs (and opens from the Home hero).
 * Profile is reached through the Sign in / account button at the bottom of the sidebar.
 */
export const SIDEBAR_ITEMS: NavItem[] = [
  HOME,
  { href: "/browse", label: "Browse", icon: Search },
  { href: "/chat", label: "Ask Bestie", icon: MessageCircle },
  { href: "/orders", label: "Orders", icon: ReceiptText },
];

/** "/" only matches exactly; other items also match their sub-pages (e.g. /orders/123). */
export function isActive(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}
