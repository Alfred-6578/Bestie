"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, type CSSProperties } from "react";
import { ArrowRight } from "lucide-react";
import { TOWN_STEPS } from "./newInTownSteps";

/**
 * Scroll story for "New in town", on phones and desktop. The block is tall; the inner frame sticks to the screen
 * while you scroll through it. Scroll position drives two numbers (--r1, --r2) that wipe photo 2 and
 * photo 3 up over the one before, fill the timeline line, and light up the current step. No state and no
 * re-renders: the scroll handler only writes CSS variables and one data attribute on the root.
 */
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

// Literal class names so Tailwind can see them. Step 1 is always lit; steps 2 and 3 light up once the story reaches them.
const LIT = [
  { text: "text-white", dot: "bg-bz-aqua text-bz-ink" },
  {
    text: "text-white/45 group-data-[step=1]/story:text-white group-data-[step=2]/story:text-white",
    dot: "bg-white/20 text-white group-data-[step=1]/story:bg-bz-aqua group-data-[step=1]/story:text-bz-ink group-data-[step=2]/story:bg-bz-aqua group-data-[step=2]/story:text-bz-ink",
  },
  {
    text: "text-white/45 group-data-[step=2]/story:text-white",
    dot: "bg-white/20 text-white group-data-[step=2]/story:bg-bz-aqua group-data-[step=2]/story:text-bz-ink",
  },
];

export function NewInTownScroll() {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    let raf = 0;

    const update = () => {
      raf = 0;
      const rect = el.getBoundingClientRect();
      const span = rect.height - window.innerHeight;
      const p = span > 0 ? clamp01(-rect.top / span) : 0;
      const r1 = clamp01((p - 0.2) / 0.22);
      const r2 = clamp01((p - 0.6) / 0.22);
      el.style.setProperty("--r1", r1.toFixed(3));
      el.style.setProperty("--r2", r2.toFixed(3));
      el.style.setProperty("--fill", ((r1 + r2) / 2).toFixed(3));
      el.dataset.step = String(r2 > 0.5 ? 2 : r1 > 0.5 ? 1 : 0);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div ref={root} data-step="0" style={{ "--r1": 0, "--r2": 0, "--fill": 0 } as CSSProperties} className="group/story relative h-[330svh] lg:h-[300vh]">
      <div className="sticky top-0 h-svh">
        {/* phone: a column (heading, photo, step tracker, button). desktop: heading + timeline on the left, photo on the right. */}
        <div className="mx-auto flex h-full w-full max-w-[120rem] flex-col gap-4 px-[clamp(1rem,4vw,3.75rem)] pt-[4.75rem] pb-5 lg:grid lg:grid-cols-[1fr_1.1fr] lg:items-center lg:gap-16 lg:pt-[72px] lg:pb-0">
          <div className="contents lg:block">
            <div className="order-1">
              <p className="text-xs font-bold tracking-widest text-bz-aqua uppercase sm:text-sm">Your first 24 hours</p>
              <h2 className="font-display mt-2 text-3xl leading-[1.04] font-extrabold tracking-[-0.02em] text-balance sm:text-4xl lg:mt-3 lg:text-5xl lg:leading-[1.02] xl:text-6xl">
                New in town? Your Bestyy&apos;s <span className="text-bz-aqua">got you.</span>
              </h2>
              <p className="mt-2 max-w-md text-base leading-snug text-white/85 lg:mt-4 lg:text-lg lg:leading-relaxed">From your first night to your first groceries.</p>
            </div>

            {/* phone: step tracker, a line that fills between three stops, and only the current step's words */}
            <div className="order-3 lg:hidden">
              <div className="flex items-center">
                {TOWN_STEPS.map(({ when, Icon }, i) => (
                  <div key={when} className={`flex items-center ${i === 0 ? "" : "flex-1"}`}>
                    {i > 0 && (
                      <span aria-hidden className="relative mx-2 h-0 flex-1 border-t-2 border-dashed border-white/25">
                        <span className="absolute -top-0.5 left-0 block h-0.5 bg-bz-aqua" style={{ width: `calc(var(--r${i}) * 100%)` }} />
                      </span>
                    )}
                    <span className={`flex size-9 shrink-0 items-center justify-center rounded-full transition-colors duration-500 ${LIT[i].dot}`}>
                      <Icon aria-hidden className="size-4" />
                    </span>
                  </div>
                ))}
              </div>
              <div className="relative mt-3 h-[5.5rem]">
                {TOWN_STEPS.map(({ when, title, text }, i) => (
                  <div key={when} className={`absolute inset-0 opacity-0 transition-opacity duration-500 ${i === 0 ? "group-data-[step=0]/story:opacity-100" : i === 1 ? "group-data-[step=1]/story:opacity-100" : "group-data-[step=2]/story:opacity-100"}`}>
                    <p className="text-xs font-bold tracking-widest text-bz-aqua uppercase">{when}</p>
                    <p className="font-display mt-0.5 text-xl font-extrabold">{title}</p>
                    <p className="text-base leading-snug text-white/85">{text}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* desktop: the full timeline, with a dashed track and a solid line that fills as you scroll */}
            <ol className="relative mt-8 hidden max-w-md lg:order-none lg:block">
              <span aria-hidden className="absolute top-5 bottom-5 left-[19px] border-l-2 border-dashed border-white/25" />
              <span aria-hidden className="absolute top-5 bottom-5 left-[19px] w-0.5">
                <span className="block w-full bg-bz-aqua" style={{ height: "calc(var(--fill) * 100%)" }} />
              </span>
              {TOWN_STEPS.map(({ when, Icon, title, text }, i) => (
                <li key={when} className="relative flex items-start gap-4 pb-6 last:pb-0">
                  <span className={`relative z-10 flex size-10 shrink-0 items-center justify-center rounded-full ring-4 ring-bz-ink transition-colors duration-500 ${LIT[i].dot}`}>
                    <Icon aria-hidden className="size-5" />
                  </span>
                  <span className={`block transition-colors duration-500 ${LIT[i].text}`}>
                    <span className="block text-xs font-bold tracking-widest uppercase">{when}</span>
                    <span className="font-display mt-0.5 block text-xl font-extrabold">{title}</span>
                    <span className="block text-base leading-snug">{text}</span>
                  </span>
                </li>
              ))}
            </ol>

            <Link
              href="/browse"
              className="order-4 inline-flex h-12 w-full items-center justify-center gap-2 rounded-md bg-white px-7 text-base font-bold text-bz-ink transition-transform duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white active:scale-[0.97] lg:mt-8 lg:h-13 lg:w-fit lg:justify-start"
            >
              Order now
              <ArrowRight aria-hidden className="size-5" />
            </Link>
          </div>

          {/* three photos stacked; 2 and 3 wipe up over the one before. On a phone it takes whatever height is left. */}
          <div className="relative order-2 min-h-40 w-full flex-1 lg:h-[min(36rem,calc(100svh-11rem))] lg:flex-none">
            {TOWN_STEPS.map(({ photo, alt, when, Icon }, i) => (
              <div
                key={photo}
                className="absolute inset-0 overflow-hidden rounded-3xl"
                style={i === 0 ? undefined : { clipPath: `inset(calc((1 - var(--r${i})) * 100%) 0 0 0 round 1.5rem)` }}
              >
                <Image
                  src={photo}
                  alt={alt}
                  fill
                  sizes="(min-width: 1024px) 55vw, 100vw"
                  className="object-cover"
                  style={i === 0 ? undefined : { transform: `scale(calc(1.12 - 0.12 * var(--r${i})))` }}
                />
                <span className="absolute top-3 left-3 inline-flex items-center gap-2 rounded-full bg-white py-1.5 pr-3.5 pl-2.5 text-sm font-bold text-bz-ink lg:top-5 lg:left-5 lg:py-2 lg:pr-4 lg:pl-3">
                  <Icon aria-hidden className="size-4 text-bz-deep" />
                  {when}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
