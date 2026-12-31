"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowRight, CircleCheck, Receipt, Send, ShieldCheck, Wallet } from "lucide-react";
import { LogoMark } from "@/components/brand/Logo";
import { Reveal } from "./Reveal";

const naira = (n: number) => `₦${n.toLocaleString("en-NG")}`;
const MIN = 300;
const MAX = 100_000;

/**
 * Meet your Bestyy. A small working demo of the "Ask Bestyy" chat: type or pick a budget, it finds the
 * most filling meal that fits with delivery included, and you can ask for something cheaper or different.
 * It never orders without your OK. The meals, kitchens and prices are PLACEHOLDERS; the real chat
 * lives in the app and is also a mock for now.
 */
type Dish = { id: string; name: string; kitchen: string; item: number; delivery: number };
const DISHES: Dish[] = [
  { id: "indomie", name: "Indomie with egg and plantain", kitchen: "Mama T's Corner", item: 1000, delivery: 400 },
  { id: "beans", name: "Beans and fried plantain", kitchen: "Mama T's Corner", item: 1200, delivery: 400 },
  { id: "jollof", name: "Jollof rice and chicken", kitchen: "Mama's Kitchen", item: 2200, delivery: 500 },
  { id: "friedrice", name: "Fried rice and turkey", kitchen: "Mama's Kitchen", item: 2800, delivery: 500 },
  { id: "egusi", name: "Egusi soup with pounded yam", kitchen: "Mama Nkechi's", item: 3200, delivery: 600 },
  { id: "suya", name: "Suya platter with extra onions", kitchen: "Spice Route", item: 3600, delivery: 600 },
  { id: "grill", name: "Grilled chicken, jollof and zobo", kitchen: "Spice Route", item: 4000, delivery: 600 },
  { id: "share", name: "Jollof, chicken and drinks for two", kitchen: "Spice Route", item: 6500, delivery: 700 },
];
const total = (d: Dish) => d.item + d.delivery;
const BUDGETS = [1500, 3000, 5000];
const BENEFITS = [
  { Icon: Wallet, title: "Fits your budget", text: "Tell it what you want to spend and it only shows meals that fit." },
  { Icon: Receipt, title: "Delivery included", text: "The total you see already has delivery in it. No surprises at checkout." },
  { Icon: ShieldCheck, title: "You stay in charge", text: "Bestyy never orders without your OK, and nothing is charged until you pay." },
];
const CHIP = "h-10 rounded-full px-4 text-sm font-bold transition-transform duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bz-deep active:scale-[0.96]";

type Msg =
  | { id: number; kind: "you"; text: string }
  | { id: number; kind: "bot"; text: string; dish?: Dish; budget?: number; chips?: boolean }
  | { id: number; kind: "confirm"; dish: Dish };

function parseBudget(raw: string): number | null {
  const m = raw.toLowerCase().replace(/[₦,\s]/g, "").match(/(\d+(?:\.\d+)?)(k)?/);
  if (!m) return null;
  const n = Math.round(parseFloat(m[1]) * (m[2] ? 1000 : 1));
  return n >= MIN && n <= MAX ? n : null;
}

function BudgetBar({ spend, budget }: { spend: number; budget: number }) {
  const over = spend > budget;
  const pct = Math.min(100, Math.round((spend / budget) * 100));
  return (
    <div className="mt-3">
      <div className="h-2 overflow-hidden rounded-full bg-bz-ink/10">
        <div
          className={`h-full rounded-full transition-[width] duration-700 ease-out ${over ? "bg-bz-ink" : "bg-bz-core"}`}
          style={{ width: `${pct}%` }}
        />
      </div>
      <p className="mt-1.5 flex justify-between text-xs font-semibold text-bz-ink/70 tabular-nums">
        <span>{naira(spend)} with delivery</span>
        <span className={over ? "text-bz-ink" : "text-bz-deep"}>{over ? `${naira(spend - budget)} over` : `${naira(budget - spend)} left`}</span>
      </p>
    </div>
  );
}

function Typing() {
  return (
    <span className="inline-flex items-center gap-1 rounded-2xl rounded-bl-md bg-[#eef5f3] px-4 py-3" role="status" aria-label="Bestyy is typing">
      {[0, 1, 2].map((i) => (
        <span key={i} className="size-1.5 rounded-full bg-bz-ink/50 [animation:float_1s_ease-in-out_infinite]" style={{ animationDelay: `${i * 150}ms` }} />
      ))}
    </span>
  );
}

export function BotSection() {
  const [budget, setBudget] = useState(3000);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [typing, setTyping] = useState(false);
  const [draft, setDraft] = useState("");
  const router = useRouter();
  const box = useRef<HTMLDivElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const idRef = useRef(0);
  const shown = useRef<string[]>([]);
  const current = useRef<Dish | null>(null);
  const started = useRef(false);
  const budgetRef = useRef(3000);

  const nextId = () => ++idRef.current;
  const later = (fn: () => void, ms: number) => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    timers.current.push(setTimeout(fn, reduce ? 0 : ms));
  };
  const clearAll = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  };

  // You say something, Bestyy "types" for a moment, then answers.
  function exchange(you: string, reply: () => Msg, reset = false) {
    clearAll();
    const mine: Msg = { id: nextId(), kind: "you", text: you };
    setMsgs((m) => (reset ? [mine] : [...m, mine]));
    later(() => setTyping(true), 500);
    later(() => {
      setTyping(false);
      setMsgs((m) => [...m, reply()]);
    }, 1500);
  }

  function fits(b: number) {
    return DISHES.filter((d) => total(d) <= b).sort((a, c) => c.item - a.item);
  }

  function ask(b: number, said?: string) {
    setBudget(b);
    budgetRef.current = b;
    shown.current = [];
    current.current = null;
    exchange(said ?? `I've got ${naira(b)}. What should I eat?`, () => {
      const best = fits(b)[0];
      if (best) {
        shown.current = [best.id];
        current.current = best;
        return { id: nextId(), kind: "bot", text: `Here's the best fit. With delivery you'd have ${naira(b - total(best))} left.`, dish: best, budget: b, chips: true };
      }
      const closest = [...DISHES].sort((a, c) => total(a) - total(c))[0];
      shown.current = [closest.id];
      current.current = closest;
      return { id: nextId(), kind: "bot", text: `Nothing fits under ${naira(b)} once delivery is added. The closest is this one. Want to raise your budget?`, dish: closest, budget: b, chips: true };
    }, true);
  }

  function follow(kind: "cheaper" | "else") {
    const b = budgetRef.current;
    const cur = current.current;
    exchange(kind === "cheaper" ? "Something cheaper" : "Something else", () => {
      const pool = fits(b).filter((d) => !shown.current.includes(d.id));
      const pick = kind === "cheaper" ? pool.filter((d) => !cur || d.item < cur.item)[0] : pool[0];
      if (!pick) {
        return { id: nextId(), kind: "bot", text: kind === "cheaper" ? "That's the cheapest meal I have that fits." : `That's everything I have under ${naira(b)} right now.`, chips: false };
      }
      shown.current = [...shown.current, pick.id];
      current.current = pick;
      return { id: nextId(), kind: "bot", text: kind === "cheaper" ? `Cheaper pick. You'd have ${naira(b - total(pick))} left.` : `Something different. You'd have ${naira(b - total(pick))} left.`, dish: pick, budget: b, chips: true };
    });
  }

  function choose() {
    const d = current.current;
    if (!d) return;
    exchange("Choose this", () => ({ id: nextId(), kind: "confirm", dish: d }));
  }

  // Send hands the person over to the real chat page. Only the budget can be carried across (the app reads ?budget=).
  function submit(e: FormEvent) {
    e.preventDefault();
    const b = parseBudget(draft.trim());
    router.push(b ? `/chat?budget=${b}` : "/chat");
  }

  // Starts when the demo scrolls into view.
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting && !started.current) {
          started.current = true;
          ask(3000);
          io.disconnect();
        }
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      clearAll();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    scroller.current?.scrollTo({ top: scroller.current.scrollHeight, behavior: "smooth" });
  }, [msgs, typing]);

  const last = msgs[msgs.length - 1];
  const showChips = !typing && last?.kind === "bot" && last.chips && !!last.dish;

  return (
    <section id="bot" className="scroll-mt-20 overflow-x-clip bg-white py-16 md:py-24">
      <div className="mx-auto grid max-w-[120rem] items-center gap-12 px-[clamp(1rem,4vw,3.75rem)] lg:grid-cols-[1fr_1fr] lg:gap-20">
        <Reveal>
          <p className="text-sm font-bold tracking-widest text-bz-deep uppercase">Meet your Bestyy</p>
          <h2 className="font-display mt-3 text-4xl leading-[1.02] font-extrabold tracking-[-0.02em] text-balance text-bz-ink sm:text-5xl lg:text-6xl">
            Tell it your budget. It does the rest.
          </h2>
          <p className="mt-5 max-w-lg text-lg leading-relaxed text-bz-ink/80">
            Say what you feel like and how much you want to spend. Your Bestyy finds meals that fit, delivery included, and never orders without your OK.
          </p>

          <ul className="mt-8 max-w-lg">
            {BENEFITS.map(({ Icon, title, text }) => (
              <li key={title} className="flex gap-4 border-t border-bz-ink/10 py-4 first:border-t-0 first:pt-0">
                <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-bz-mint text-bz-deep">
                  <Icon aria-hidden className="size-6" />
                </span>
                <span className="leading-snug">
                  <span className="font-display block text-lg font-extrabold text-bz-ink">{title}</span>
                  <span className="block text-base text-bz-ink/75">{text}</span>
                </span>
              </li>
            ))}
          </ul>

          <Link
            href="/chat"
            className="mt-8 inline-flex h-13 items-center gap-2 rounded-md bg-bz-deep px-7 text-base font-bold text-white transition-transform duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bz-deep active:scale-[0.97]"
          >
            Ask Bestyy
            <ArrowRight aria-hidden className="size-5" />
          </Link>
        </Reveal>

        <Reveal delay={150}>
          {/* On tablets and up the chat sits inside a phone frame; on a real phone it is just a card. */}
          <div ref={box} className="mx-auto w-full max-w-lg md:max-w-[23rem] md:rounded-[3rem] md:bg-bz-ink md:p-3 md:shadow-[0_30px_70px_rgb(6_48_42/0.3)]">
            <div className="relative overflow-hidden rounded-3xl border border-bz-ink/10 bg-white shadow-[0_20px_60px_rgb(6_48_42/0.14)] md:rounded-[2.25rem] md:border-0 md:shadow-none">
              <span aria-hidden className="absolute top-2.5 left-1/2 hidden h-5 w-24 -translate-x-1/2 rounded-full bg-bz-ink md:block" />
              <div className="flex items-center gap-3 border-b border-bz-ink/10 px-5 py-4 md:pt-11">
                <LogoMark size={36} />
                <div className="leading-tight">
                  <p className="font-display text-lg font-extrabold text-bz-ink">Bestyy</p>
                  <p className="text-xs text-bz-ink/60">Demo conversation</p>
                </div>
              </div>

              <div ref={scroller} className="flex h-[30rem] flex-col gap-3 overflow-y-auto p-4 sm:h-[34rem] md:h-[32rem]" aria-live="polite">
                {msgs.map((m) => {
                  if (m.kind === "you")
                    return (
                      <p key={m.id} className="max-w-[85%] self-end rounded-2xl rounded-br-md bg-bz-deep px-4 py-2.5 text-[15px] text-white [animation:rise_.4s_ease-out_both]">
                        {m.text}
                      </p>
                    );
                  if (m.kind === "confirm")
                    return (
                      <div key={m.id} className="max-w-[92%] self-start rounded-2xl rounded-bl-md bg-[#eef5f3] p-3.5 text-sm text-bz-ink [animation:rise_.4s_ease-out_both]">
                        <p className="flex items-center gap-1.5 font-bold">
                          <CircleCheck aria-hidden className="size-4 text-bz-deep" /> Added to your basket
                        </p>
                        <p className="mt-2 flex items-center justify-between">
                          <span className="truncate pr-3">{m.dish.name}</span>
                          <span className="font-display text-lg font-extrabold tabular-nums">{naira(total(m.dish))}</span>
                        </p>
                        <p className="mt-1 text-xs text-bz-ink/70">Bestyy never orders without your OK. Nothing is charged until you pay.</p>
                        <span className="mt-3 inline-flex h-10 items-center rounded-lg bg-bz-deep px-4 text-sm font-bold text-white">Check out · {naira(total(m.dish))}</span>
                      </div>
                    );
                  return (
                    <div key={m.id} className="flex max-w-[92%] flex-col gap-2.5 self-start [animation:rise_.4s_ease-out_both]">
                      <p className="rounded-2xl rounded-bl-md bg-[#eef5f3] px-4 py-2.5 text-[15px] text-bz-ink">{m.text}</p>
                      {m.dish && m.budget && (
                        <div className="rounded-2xl border border-bz-ink/10 p-2.5">
                          <div className="flex gap-3">
                            <div className="relative size-20 shrink-0 overflow-hidden rounded-xl">
                              <Image src="/landing/eat.jpg" alt="" fill sizes="80px" className="object-cover" />
                            </div>
                            <div className="min-w-0 leading-tight">
                              <p className="text-[15px] font-extrabold text-bz-ink">{m.dish.name}</p>
                              <p className="mt-0.5 truncate text-xs text-bz-ink/65">{m.dish.kitchen}</p>
                              <p className="mt-2 text-sm font-bold text-bz-ink tabular-nums">
                                {naira(m.dish.item)} <span className="font-normal text-bz-ink/65">+ {naira(m.dish.delivery)} delivery</span>
                              </p>
                            </div>
                          </div>
                          <BudgetBar spend={total(m.dish)} budget={m.budget} />
                        </div>
                      )}
                    </div>
                  );
                })}
                {typing && (
                  <div className="self-start [animation:rise_.3s_ease-out_both]">
                    <Typing />
                  </div>
                )}
                {showChips && (
                  <div className="flex flex-wrap gap-2 [animation:rise_.4s_ease-out_both]">
                    <button type="button" onClick={() => choose()} className={`${CHIP} bg-bz-deep text-white`}>
                      Choose this
                    </button>
                    <button type="button" onClick={() => follow("cheaper")} className={`${CHIP} border-2 border-bz-deep/30 text-bz-ink`}>
                      Something cheaper
                    </button>
                    <button type="button" onClick={() => follow("else")} className={`${CHIP} border-2 border-bz-deep/30 text-bz-ink`}>
                      Something else
                    </button>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2 border-t border-bz-ink/10 px-3 pt-3">
                <span className="pr-1 text-xs font-bold text-bz-ink/60">Try</span>
                {BUDGETS.map((b) => (
                  <button
                    key={b}
                    type="button"
                    aria-pressed={budget === b}
                    onClick={() => ask(b)}
                    className={`h-9 rounded-full border-2 px-4 text-sm font-bold tabular-nums transition-transform duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bz-deep active:scale-[0.96] ${
                      budget === b ? "border-bz-deep bg-bz-deep text-white" : "border-bz-deep/30 text-bz-ink"
                    }`}
                  >
                    {naira(b)}
                  </button>
                ))}
              </div>
              <form onSubmit={submit} className="flex items-center gap-2 p-3">
                <label htmlFor="bot-input" className="sr-only">
                  Type a budget, like 2500
                </label>
                <input
                  id="bot-input"
                  value={draft}
                  onChange={(e) => setDraft(e.target.value.slice(0, 40))}
                  inputMode="text"
                  autoComplete="off"
                  placeholder="Or ask Bestyy, like ₦2,500"
                  className="h-11 min-w-0 flex-1 rounded-full bg-[#eef5f3] px-4 text-base text-bz-ink placeholder:text-bz-ink/55 focus:outline-2 focus:outline-bz-deep"
                />
                <button type="submit" aria-label="Send to Bestyy chat" className="flex size-11 shrink-0 items-center justify-center rounded-full bg-bz-deep text-white transition-transform duration-150 active:scale-[0.92] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bz-deep">
                  <Send aria-hidden className="size-5" />
                </button>
              </form>
            </div>

          </div>
        </Reveal>
      </div>
    </section>
  );
}
