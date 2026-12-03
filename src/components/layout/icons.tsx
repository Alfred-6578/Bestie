import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement> & { strokeWidth?: number };

// Same house shape for both states (rounded roof, door opening), so switching
// between outline and filled doesn't make the icon jump.
const HOUSE = "M3.5 10.4 12 3.5l8.5 6.9V19.5a1.5 1.5 0 0 1-1.5 1.5h-4v-5.5a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1V21H5a1.5 1.5 0 0 1-1.5-1.5z";

/** Home icon, outline (inactive). */
export function HomeOutlineIcon({ strokeWidth = 1.8, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinejoin="round" {...props}>
      <path d={HOUSE} />
    </svg>
  );
}

/** Home icon, filled (active), as in the reference design. */
export function HomeFilledIcon({ strokeWidth = 1.8, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth={strokeWidth} strokeLinejoin="round" {...props}>
      <path d={HOUSE} />
    </svg>
  );
}
