import type { SVGProps } from "react";
import type { DishCategory } from "@/lib/types";
import { IL } from "./palette";

/**
 * Category icons, illustration style "C": flat fills, no outlines, one darker shade shape per
 * object (bottom-right), rounded forms, max ~6 small detail marks. 64×64 artboard, object fills
 * ~75% of the width, centred, sitting on y≈56. Must be shown on a coloured surface (cream/peach):
 * white ware vanishes on white. Decorative by default (aria-hidden); the visible label names it.
 */
type IconProps = Omit<SVGProps<SVGSVGElement>, "viewBox">;

function Frame({ children, ...props }: IconProps & { children: React.ReactNode }) {
  return (
    <svg viewBox="0 0 64 64" fill="none" aria-hidden xmlns="http://www.w3.org/2000/svg" {...props}>
      <ellipse cx="32" cy="58" rx="20" ry="2.6" fill={IL.ground} />
      {children}
    </svg>
  );
}

const grain = (x: number, y: number, r: number, fill: string = IL.riceGrain) => (
  <rect x={x} y={y} width="4.2" height="1.6" rx="0.8" fill={fill} transform={`rotate(${r} ${x + 2} ${y + 0.8})`} />
);

/**
 * Rice: white bowl, a low wide jollof mound (a tall round mound read as an orange fruit),
 * scattered grains and two plantain slices to say "jollof", not "fruit".
 */
export function RiceIcon(props: IconProps) {
  return (
    <Frame {...props}>
      <path d="M9 34 C11 25 19 20 32 20 C45 20 53 25 55 34 Z" fill={IL.rice} />
      <path d="M41 21 C48 23 53 27 55 34 L43 34 C44 29 43 25 41 21 Z" fill={IL.riceShade} />
      {grain(14, 29, -25)}
      {grain(20, 24, 15)}
      {grain(27, 28, -40)}
      {grain(34, 23, 30)}
      {grain(38, 29, -10)}
      {grain(25, 22, 50)}
      <ellipse cx="18" cy="32" rx="5" ry="3" fill={IL.plantain} transform="rotate(-15 18 32)" />
      <ellipse cx="26" cy="33" rx="5" ry="3" fill={IL.plantain} transform="rotate(10 26 33)" />
      <path d="M8 33 H56 C56 46 45 55 32 55 C19 55 8 46 8 33 Z" fill={IL.ware} />
      <path d="M44 33 H56 C56 43 50 51 41 54 C46 48 46 40 44 33 Z" fill={IL.wareShade} />
    </Frame>
  );
}

/** Swallow: smooth mound on a low plate, with a wrap of leaf. */
export function SwallowIcon(props: IconProps) {
  return (
    <Frame {...props}>
      <ellipse cx="32" cy="50" rx="25" ry="6" fill={IL.ware} />
      <path d="M48 47 C55 48 57 50 57 50 C57 53 47 56 36 56 C44 54 49 51 48 47 Z" fill={IL.wareShade} />
      <path d="M12 47 C11 32 20 21 32 21 C44 21 53 32 52 47 C46 51 18 51 12 47 Z" fill={IL.swallow} />
      <path d="M40 23 C48 28 53 37 52 47 C49 49 44 50 39 50 C44 42 44 31 40 23 Z" fill={IL.swallowShade} />
      <path d="M14 46 C20 50 44 50 50 46 C47 52 18 53 14 46 Z" fill={IL.leaf} />
    </Frame>
  );
}

/** Soups: clay pot with egusi-orange soup and green leaf flecks. */
export function SoupIcon(props: IconProps) {
  return (
    <Frame {...props}>
      <path d="M10 28 H54 C54 44 46 55 32 55 C18 55 10 44 10 28 Z" fill={IL.clay} />
      <path d="M42 28 H54 C54 42 48 51 38 54 C43 47 44 38 42 28 Z" fill={IL.clayShade} />
      <ellipse cx="32" cy="28" rx="22" ry="6.5" fill={IL.clayShade} />
      <ellipse cx="32" cy="28.5" rx="19" ry="5" fill={IL.soup} />
      <path d="M38 25 C44 26 50 28 51 29 C48 32 41 33.5 36 33.5 C41 31 41 28 38 25 Z" fill={IL.soupShade} />
      <ellipse cx="24" cy="27.5" rx="3" ry="1.4" fill={IL.leaf} />
      <ellipse cx="33" cy="30" rx="2.6" ry="1.2" fill={IL.leaf} />
      <ellipse cx="40" cy="27" rx="2.2" ry="1.1" fill={IL.leafShade} />
      <rect x="4" y="31" width="8" height="4" rx="2" fill={IL.clayShade} />
      <rect x="52" y="31" width="8" height="4" rx="2" fill={IL.clayShade} />
    </Frame>
  );
}

/** Snacks: three stacked puff-puff with sugar specks. */
export function SnacksIcon(props: IconProps) {
  const ball = (cx: number, cy: number, r: number) => (
    <g>
      <circle cx={cx} cy={cy} r={r} fill={IL.fried} />
      <path
        d={`M${cx + r * 0.2} ${cy - r * 0.95} A${r} ${r} 0 0 1 ${cx + r * 0.35} ${cy + r * 0.94} C${cx + r * 0.85} ${cy + r * 0.2} ${cx + r * 0.75} ${cy - r * 0.55} ${cx + r * 0.2} ${cy - r * 0.95} Z`}
        fill={IL.friedShade}
      />
      <circle cx={cx - r * 0.35} cy={cy - r * 0.3} r={r * 0.09} fill={IL.friedSpeck} />
      <circle cx={cx - r * 0.05} cy={cy - r * 0.5} r={r * 0.07} fill={IL.friedSpeck} />
    </g>
  );
  return (
    <Frame {...props}>
      {ball(21, 45, 11)}
      {ball(43, 45, 11)}
      {ball(32, 26, 11)}
    </Frame>
  );
}

/** Breakfast: cup of pap with two akara beside it. */
export function BreakfastIcon(props: IconProps) {
  return (
    <Frame {...props}>
      <path d="M20 22 H52 L49 50 C48.6 53 46 55 43 55 H29 C26 55 23.4 53 23 50 Z" fill={IL.ware} />
      <path d="M44 22 H52 L49 50 C48.6 53 46 55 43 55 H40 C43 53 44.5 50 45 47 Z" fill={IL.wareShade} />
      <ellipse cx="36" cy="22" rx="16" ry="3.6" fill={IL.pap} />
      <path d="M52 28 C59 28 59 40 51 41" stroke={IL.wareShade} strokeWidth="4" strokeLinecap="round" />
      <path d="M5 50 C4 42 10 38 15 39 C20 40 22 45 21 50 C19 55 7 55 5 50 Z" fill={IL.fried} />
      <path d="M15 39.5 C20 41 22 45 21 50 C20 53 16 55 12 55 C16 51 17 44 15 39.5 Z" fill={IL.friedShade} />
      <circle cx="10" cy="44" r="0.9" fill={IL.friedSpeck} />
      <circle cx="13" cy="42" r="0.7" fill={IL.friedSpeck} />
    </Frame>
  );
}

/** Drinks: zobo bottle with orange cap and cream label. */
export function DrinksIcon(props: IconProps) {
  return (
    <Frame {...props}>
      <rect x="27" y="5" width="10" height="6" rx="2" fill={IL.cap} />
      <path d="M28 11 H36 V16 C36 19 44 21 44 28 V52 C44 54.2 42.2 56 40 56 H24 C21.8 56 20 54.2 20 52 V28 C20 21 28 19 28 16 Z" fill={IL.zobo} />
      <path d="M38 21 C42 23 44 25 44 28 V52 C44 54.2 42.2 56 40 56 H36 C38.5 55 39.5 53 39.5 51 V27 C39.5 25 39 23 38 21 Z" fill={IL.zoboShade} />
      <rect x="20" y="34" width="24" height="11" fill={IL.label} />
      <rect x="24" y="38.5" width="12" height="2" rx="1" fill={IL.zobo} />
      <rect x="23.5" y="24" width="2.6" height="7" rx="1.3" fill="#ffffff" fillOpacity="0.55" />
    </Frame>
  );
}

/** Draft icons for the original six categories only (on hold, style guide). Beans/noodles/grills have none. */
export const CATEGORY_ICONS: Partial<Record<DishCategory, (p: IconProps) => React.JSX.Element>> = {
  rice: RiceIcon,
  swallow: SwallowIcon,
  soup: SoupIcon,
  snacks: SnacksIcon,
  breakfast: BreakfastIcon,
  drinks: DrinksIcon,
};
