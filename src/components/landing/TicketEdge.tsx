"use client";

import { useLayoutEffect, useRef, useState } from "react";

const TILE = 20; // px per notch
const H = 10;
const R = 7.5;

/**
 * Row of half-circle notches along the bottom of the hero. Drawn as vector circles (no gradients,
 * so no hairline seams) and the count is worked out from the width, so whole circles always fit.
 * `below` is the colour of the section underneath (the notches show it). The shape overlaps its neighbours by 1px to hide sub-pixel gaps.
 */
export function TicketEdge({ fill = "#006b5d", below = "#fff" }: { fill?: string; below?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [n, setN] = useState(72);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => setN(Math.max(4, Math.round(el.clientWidth / TILE)));
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const w = n * TILE;
  return (
    <div ref={ref} aria-hidden className="relative -mt-px h-2.5 w-full">
      <svg viewBox={`0 0 ${w} ${H}`} preserveAspectRatio="none" className="absolute inset-0 block h-full w-full overflow-visible" shapeRendering="geometricPrecision">
        <path d={`M0 -1 H${w} V${H + 1} H0 Z`} fill={fill} />
        {Array.from({ length: n }, (_, i) => (
          <circle key={i} cx={i * TILE + TILE / 2} cy={H + 0.5} r={R} fill={below} />
        ))}
        <rect x="0" y={H + 0.5} width={w} height="2" fill={below} />
      </svg>
    </div>
  );
}
