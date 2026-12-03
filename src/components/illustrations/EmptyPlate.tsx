import type { SVGProps } from "react";
import { IL } from "./palette";

/**
 * Empty-state illustration, style "C". Faces are allowed ONLY on empty/error states:
 * ink dot eyes + one simple mouth line, never more detail than that.
 * 200×200 artboard; show on a cream/peach surface. Decorative: pair with a text message.
 */
export function EmptyPlate(props: Omit<SVGProps<SVGSVGElement>, "viewBox">) {
  return (
    <svg viewBox="0 0 200 200" fill="none" aria-hidden xmlns="http://www.w3.org/2000/svg" {...props}>
      <ellipse cx="100" cy="170" rx="64" ry="8" fill={IL.ground} />

      {/* Fork */}
      <rect x="27" y="78" width="9" height="78" rx="4.5" fill={IL.utensil} />
      <path d="M22 44 V70 C22 80 41 80 41 70 V44" stroke={IL.utensil} strokeWidth="5" strokeLinecap="round" />
      <rect x="29.3" y="44" width="4.4" height="26" rx="2.2" fill={IL.utensil} />
      <path d="M33 80 C36 82 36 120 35 156 L31.5 156 C32 120 32 90 33 80 Z" fill={IL.utensilShade} />

      {/* Spoon */}
      <rect x="164" y="84" width="9" height="72" rx="4.5" fill={IL.utensil} />
      <ellipse cx="168.5" cy="62" rx="12" ry="19" fill={IL.utensil} />
      <path d="M172 45 C178 50 181 58 180 66 C179 74 175 79 170 81 C174 74 176 58 172 45 Z" fill={IL.utensilShade} />

      {/* Plate (top-down) */}
      <circle cx="100" cy="102" r="58" fill={IL.ware} />
      <path d="M134 56 C150 66 160 84 158 106 C156 132 136 154 110 159 C134 146 148 124 148 100 C148 82 143 67 134 56 Z" fill={IL.wareShade} />
      <circle cx="100" cy="102" r="44" fill={IL.wareRim} />

      {/* Face (empty states only) */}
      <circle cx="87" cy="94" r="4" fill={IL.ink} />
      <circle cx="113" cy="94" r="4" fill={IL.ink} />
      <path d="M88 116 C93 109 107 109 112 116" stroke={IL.ink} strokeWidth="4" strokeLinecap="round" />

      {/* Two stray grains */}
      <rect x="92" y="132" width="7" height="2.6" rx="1.3" fill={IL.riceGrain} transform="rotate(-25 95.5 133.3)" />
      <rect x="104" y="136" width="7" height="2.6" rx="1.3" fill={IL.riceGrain} transform="rotate(20 107.5 137.3)" />
    </svg>
  );
}
