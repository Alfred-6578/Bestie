"use client";

import { useEffect, useRef, useState } from "react";

/** The hand-drawn squiggle from the hero, drawn on the first time it scrolls into view. Sits under the text it is placed in (put it inside a `relative inline-block` element). */
export function DrawnUnderline() {
  const ref = useRef<SVGSVGElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setShown(true);
          io.disconnect();
        }
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <svg ref={ref} aria-hidden viewBox="0 0 200 14" preserveAspectRatio="none" className="absolute -bottom-1 left-0 h-[0.14em] w-full overflow-visible">
      <path
        d="M3 9 C 40 2, 70 13, 105 7 S 170 3, 197 8"
        fill="none"
        stroke="currentColor"
        strokeWidth="5"
        strokeLinecap="round"
        pathLength="1"
        strokeDasharray="1"
        strokeDashoffset={shown ? 0 : 1}
        className="transition-[stroke-dashoffset] delay-300 duration-[900ms] ease-out motion-reduce:transition-none"
      />
    </svg>
  );
}
