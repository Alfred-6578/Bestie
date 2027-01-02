"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  BedDouble,
  Clapperboard,
  History,
  Send,
  ShoppingBasket,
  SquarePen,
  Utensils,
} from "lucide-react";
import { useArea } from "@/components/area/AreaProvider";
import { useBasket } from "@/components/basket/BasketProvider";
import { useBudget } from "@/components/budget/BudgetProvider";
import { LogoMark } from "@/components/brand/Logo";
import { Chip } from "@/components/ui/Chip";
import { answer, MAX_BUDGET, MIN_BUDGET, type Query } from "@/lib/chatEngine";
import {
  CHAT_COPY,
  answerListings,
  parseMoney,
  routeVertical,
  type ListingQuery,
} from "@/lib/chatListings";
import { getListings, type ListingVertical } from "@/lib/mock/listings";
import { chatTitle, useChats, type StoredMsg } from "@/lib/chats";
import { formatNaira } from "@/lib/format";
import { MOCK_EPOCH, getAreas, getDishes } from "@/lib/mock/queries";
import { placedLabel } from "@/lib/orders";
import type { Dish } from "@/lib/types";
import { useNow } from "@/lib/useNow";
import { ChatRail } from "./ChatRail";
import { ChatsSheet } from "./ChatsSheet";
import {
  ConfirmCard,
  ListingOption,
  OptionCard,
  TypingBubble,
} from "./ChatParts";

type Msg = StoredMsg;

/** Option cards older than this show "Prices from …" (prices and stock move). */
/** Highest budget the chat accepts (Shop items can cost a lot more than a meal). */
const MAX_CHAT_BUDGET = 2_000_000;

const STARTER_ICON = {
  eat: Utensils,
  shop: ShoppingBasket,
  stay: BedDouble,
  watch: Clapperboard,
} as const;

const STALE_MS = 30 * 60 * 1000;

export function ChatScreen() {
  const { area, setAreaId, openPicker } = useArea();
  const { budget: eatBudget, setBudget: setEatBudget } = useBudget();
  const { add } = useBasket();
  const now = useNow() ?? MOCK_EPOCH;
  const params = useSearchParams();
  const fromHome = params.get("budget");
  // One budget for the conversation: the latest amount mentioned or picked. Food amounts also update the app-wide food budget.
  const urlN = Number(fromHome);
  const urlBudget = urlN >= MIN_BUDGET && urlN <= MAX_CHAT_BUDGET ? urlN : null;
  const [picked, setPicked] = useState<number | null | undefined>(undefined);
  const budget = picked === undefined ? (urlBudget ?? eatBudget) : picked;
  const setBudget = (n: number | null) => {
    setPicked(n);
    if (n === null || (n >= MIN_BUDGET && n <= MAX_BUDGET)) setEatBudget(n);
  };
  const { chats, upsert, rename, togglePin, remove } = useChats();

  const [messages, setMessages] = useState<Msg[]>([]);
  const [chatsOpen, setChatsOpen] = useState(false);
  /** The saved chat being shown (null = a new chat that hasn't been started yet). */
  const [activeId, setActiveId] = useState<string | null>(null);
  const chatId = useRef<string | null>(null);
  const createdAt = useRef(0);
  const skipSave = useRef(false);
  /** Resume the latest chat once, unless we arrived from Home with a budget (that starts fresh). */
  const resumed = useRef(fromHome !== null);
  const chatsRef = useRef(chats);
  const budgetRef = useRef(budget);
  useLayoutEffect(() => {
    chatsRef.current = chats;
    budgetRef.current = budget;
  });
  const [typing, setTyping] = useState(false);
  const [text, setText] = useState("");
  const nextId = useRef(1);
  const last = useRef<Query | undefined>(undefined);
  const lastListing = useRef<ListingQuery | undefined>(undefined);
  /** What the last reply was about, so "cheaper" or "₦50k" carries on in the same area. */
  const lastArea = useRef<"eat" | ListingVertical>("eat");
  const shown = useRef<string[]>([]);
  const awaitingArea = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const endRef = useRef<HTMLDivElement>(null);

  // Budget handed over from Home (?budget=3000).
  useEffect(() => {
    const n = Number(fromHome);
    if (n >= MIN_BUDGET && n <= MAX_BUDGET) setEatBudget(n);
  }, [fromHome, setEatBudget]);

  useEffect(() => () => clearTimeout(timer.current), []);

  // Keep the newest message in view.
  useEffect(() => {
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    endRef.current?.scrollIntoView({
      block: "end",
      behavior: reduce ? "auto" : "smooth",
    });
  }, [messages, typing]);

  const push = (m: Omit<Msg, "id" | "at">) =>
    setMessages((prev) => [
      ...prev,
      { ...m, id: nextId.current++, at: Date.now() },
    ]);

  /** The first message of a new conversation creates its saved chat. */
  function ensureChat() {
    if (chatId.current) return;
    chatId.current = `c${Date.now()}`;
    createdAt.current = Date.now();
    setActiveId(chatId.current);
  }

  // Save the conversation whenever it changes (not when we merely opened it).
  useEffect(() => {
    if (skipSave.current) {
      skipSave.current = false;
      return;
    }
    const id = chatId.current;
    if (!id || messages.length === 0) return;
    const prev = chatsRef.current.find((c) => c.id === id);
    upsert({
      id,
      title:
        prev?.title ??
        chatTitle(messages.find((m) => m.role === "user")?.text ?? ""),
      pinned: prev?.pinned ?? false,
      createdAt: prev?.createdAt ?? createdAt.current,
      updatedAt: Date.now(),
      budget: budgetRef.current,
      messages,
      last: last.current,
      shown: shown.current,
    });
  }, [messages, upsert]);

  function openChat(id: string) {
    const c = chatsRef.current.find((x) => x.id === id);
    if (!c) return;
    clearTimeout(timer.current);
    skipSave.current = true;
    chatId.current = id;
    setActiveId(id);
    setMessages(c.messages);
    setTyping(false);
    last.current = c.last;
    shown.current = [...c.shown];
    lastListing.current = undefined;
    lastArea.current =
      [...c.messages].reverse().find((m) => m.listings?.length)?.listings?.[0]
        .vertical ?? "eat";
    nextId.current = Math.max(0, ...c.messages.map((m) => m.id)) + 1;
    awaitingArea.current = false;
    resumed.current = true;
  }

  // Pick up where the last conversation left off (once).
  useEffect(() => {
    if (
      resumed.current ||
      chatId.current ||
      messages.length > 0 ||
      chats.length === 0
    )
      return;
    resumed.current = true;
    openChat(chats[0].id);
    // openChat reads the latest chats from a ref; only a change in the saved list should trigger this.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chats]);

  /** `shownText` is what appears in the bubble; `askText` is what Bestyy reads (they differ for quick actions). */
  function send(shownText: string, askText = shownText, silent = false) {
    const t = shownText.trim();
    if (!t || typing) return;
    ensureChat();
    if (!silent) push({ role: "user", text: t });
    setText("");
    setTyping(true);
    // Work out what this message is about. Follow-ups ("cheaper", "₦50k") stay in the area of the last reply.
    const FOODISH =
      /\b(rice|jollof|swallow|amala|soup|beans|noodles|indomie|suya|snacks?|breakfast|lunch|dinner|meals?|food|eat|hungry|drinks?|pap|akara)\b/i;
    const fresh = routeVertical(askText);
    const area_ =
      fresh ??
      (lastArea.current !== "eat" && !FOODISH.test(askText)
        ? lastArea.current
        : "eat");
    lastArea.current = area_;
    if (area_ !== "eat") {
      const lr = answerListings(askText, {
        vertical: area_,
        budget,
        listings: getListings(area_),
        last: lastListing.current,
        shown: shown.current,
      });
      if (lr.budget) setBudget(lr.budget);
      if (lr.query) lastListing.current = lr.query;
      if (lr.listings) shown.current.push(...lr.listings.map((l) => l.id));
      awaitingArea.current = false;
      const used = parseMoney(askText, area_) ?? budget ?? undefined;
      timer.current = setTimeout(
        () => {
          setTyping(false);
          push({
            role: "bestie",
            text: lr.text,
            listings: lr.listings,
            quick: lr.quick,
            budget: used,
          });
        },
        600 + Math.min(lr.text.length * 5, 500),
      );
      return;
    }
    // An area named in the message ("I'm in Ogui", "jollof in GRA") is used right away, no picker needed.
    const named = getAreas().find((a) =>
      askText.toLowerCase().includes(a.name.toLowerCase()),
    );
    const where = named ?? area;
    if (named && named.id !== area?.id) setAreaId(named.id);
    const reply = answer(named && awaitingArea.current ? "near me" : askText, {
      budget: budget !== null && budget <= MAX_BUDGET ? budget : null,
      areaName: where?.name,
      dishes: getDishes(where?.id, now),
      last: last.current,
      shown: shown.current,
    });
    if (reply.budget) setBudget(reply.budget);
    if (reply.query) last.current = reply.query;
    if (reply.options) shown.current.push(...reply.options.map((o) => o.id));
    awaitingArea.current = Boolean(reply.needsArea);
    timer.current = setTimeout(
      () => {
        setTyping(false);
        push({
          role: "bestie",
          text: reply.text,
          options: reply.options,
          quick: reply.quick,
        });
      },
      700 + Math.min(reply.text.length * 6, 600),
    );
  }

  // After they pick an area we asked for, carry on with the same request.
  useEffect(() => {
    if (area && awaitingArea.current) {
      awaitingArea.current = false;
      send(`I'm in ${area.name}`, "near me");
    }
    // send() reads fresh state each call; only the area change should trigger this.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [area?.id]);

  function choose(dish: Dish) {
    ensureChat();
    // Option cards can be old: use today's price and stock, not the card's.
    const live = getDishes(area?.id, now).find((d) => d.id === dish.id) ?? dish;
    if (!live.available) {
      push({
        role: "bestie",
        text: `Sorry, ${dish.name} ${live.vendorOpen ? "is sold out today" : "is from a kitchen that's closed right now"}. Want me to find something else?`,
        quick: [
          { label: "Show me something else", send: "Show me something else" },
        ],
      });
      return;
    }
    add(live);
    const priceNote =
      live.price !== dish.price
        ? ` The price is now ${formatNaira(live.price)}.`
        : "";
    push({
      role: "bestie",
      text: `Added ${live.name} from ${live.vendorName}.${priceNote} Here's what that order comes to:`,
      confirm: { vendorId: live.vendorId },
    });
  }

  function newChat() {
    clearTimeout(timer.current);
    setMessages([]);
    setTyping(false);
    chatId.current = null;
    setActiveId(null);
    resumed.current = true;
    last.current = undefined;
    lastListing.current = undefined;
    lastArea.current = "eat";
    shown.current = [];
    awaitingArea.current = false;
  }

  const lastBestie = [...messages].reverse().find((m) => m.role === "bestie");

  return (
    <div className="mx-auto w-full max-w-3xl lg:grid lg:max-w-none lg:grid-cols-[264px_minmax(0,1fr)] lg:gap-8">
      {/* Desktop: past chats down the side (phones use the Chats sheet) */}
      <aside
        aria-label="Your chats"
        className="hidden lg:sticky lg:top-20 lg:block lg:self-start"
      >
        <ChatRail
          chats={chats}
          activeId={activeId}
          now={now}
          onOpen={openChat}
          onNew={newChat}
          onRename={rename}
          onTogglePin={togglePin}
          onDelete={(id) => {
            if (id === chatId.current) newChat();
            remove(id);
          }}
        />
      </aside>

      <div className="-mb-5 flex min-h-[calc(100dvh-5.25rem-env(safe-area-inset-bottom))] w-full min-w-0 flex-col md:mb-0 md:min-h-[calc(100dvh-9rem)]">
        {/* Header */}
        <header className="flex flex-col gap-3 pb-3">
          <div className="flex items-center gap-3">
            <LogoMark size={40} />
            <div className="min-w-0 flex-1">
              <h1 className="text-[20px] leading-tight font-extrabold tracking-tight text-ink">
                Bestyy
              </h1>
              <p className="text-xs text-ink-muted">
                Demo mode · replies are simulated
              </p>
            </div>
            {(chats.length > 0 || messages.length > 0) && (
              <button
                type="button"
                onClick={() => setChatsOpen(true)}
                aria-haspopup="dialog"
                className="inline-flex h-10 items-center gap-1.5 rounded-control px-3 text-sm font-extrabold text-primary-700 focus-visible:outline-2 focus-visible:outline-primary-600 lg:hidden"
              >
                <History aria-hidden className="size-4" />
                Chats
              </button>
            )}
            {messages.length > 0 && (
              <button
                type="button"
                onClick={newChat}
                className="inline-flex h-10 items-center gap-1.5 rounded-control px-3 text-sm font-extrabold text-primary-700 lg:hidden focus-visible:outline-2 focus-visible:outline-primary-600"
              >
                <SquarePen aria-hidden className="size-4" />
                <span className="max-sm:sr-only">New chat</span>
              </button>
            )}
          </div>
        </header>

        {/* Conversation */}
        <div
          role="log"
          aria-label="Conversation with Bestyy"
          aria-live="polite"
          className="flex flex-1 flex-col gap-3 py-2"
        >
          {messages.length === 0 ? (
            <div className="flex animate-[rise_0.4s_ease-out_both] flex-col gap-6 pt-3 motion-reduce:animate-none lg:my-auto lg:items-center lg:gap-10 lg:pb-16 lg:text-center">
              <div>
                <h2 className="font-display text-[28px] leading-[1.1] font-extrabold tracking-[-0.02em] text-ink md:text-[32px] lg:text-[40px]">
                  What can I find you?
                </h2>
                <p className="mt-2 max-w-md text-[15px] leading-relaxed text-ink-muted lg:mx-auto lg:mt-3 lg:text-base">
                  {CHAT_COPY.intro}
                </p>
              </div>
              <div
                role="group"
                aria-label="Suggestions"
                className="lg:w-full lg:max-w-2xl"
              >
                <p className="mb-2 text-xs font-extrabold tracking-[0.04em] text-ink-muted uppercase lg:mb-3">
                  Try asking
                </p>
                <ul className="flex flex-col gap-2 lg:grid lg:grid-cols-2 lg:gap-3">
                  {CHAT_COPY.starters.map(({ label, icon }) => {
                    const Icon = STARTER_ICON[icon];
                    return (
                      <li key={label}>
                        <button
                          type="button"
                          onClick={() => send(label)}
                          className="flex min-h-12 w-full items-center justify-between gap-3 rounded-card bg-white px-4 py-2.5 text-left lg:min-h-16 lg:px-5 text-[15px] font-bold text-ink shadow-card transition active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600"
                        >
                          <span className="flex min-w-0 items-center gap-3">
                            <Icon
                              aria-hidden
                              className="size-5 shrink-0 text-bz-deep"
                              strokeWidth={1.8}
                            />
                            {label}
                          </span>
                          <ArrowUpRight
                            aria-hidden
                            className="size-4.5 shrink-0 text-bz-deep"
                          />
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>
          ) : (
            <div className="max-w-[88%] rounded-card bg-white px-4 py-3 text-[15px] leading-relaxed text-ink shadow-card">
              {CHAT_COPY.greeting}
            </div>
          )}

          {messages.map((m) =>
            m.role === "user" ? (
              <div
                key={m.id}
                className="ml-auto max-w-[85%] rounded-card bg-bz-deep px-4 py-3 text-[15px] leading-snug font-semibold text-white"
              >
                {m.text}
              </div>
            ) : (
              <div key={m.id} className="flex flex-col gap-3 lg:max-w-2xl">
                {m.text && (
                  <div className="max-w-[88%] rounded-card bg-white px-4 py-3 text-[15px] leading-relaxed text-ink shadow-card">
                    {m.text}
                  </div>
                )}
                {m.options && (
                  <ul className="flex flex-col gap-3">
                    {m.options.map((o) => (
                      <OptionCard key={o.id} dish={o} onChoose={choose} />
                    ))}
                  </ul>
                )}
                {m.listings && (
                  <ul className="flex flex-col gap-3">
                    {m.listings.map((l) => (
                      <ListingOption
                        key={l.id}
                        listing={l}
                        budget={m.budget ?? budget}
                      />
                    ))}
                  </ul>
                )}
                {m.options && now - m.at > STALE_MS && (
                  <p className="text-xs text-ink-muted">
                    Prices from{" "}
                    {placedLabel(m.at, now).replace(/^(Today|Yesterday)/, (w) =>
                      w.toLowerCase(),
                    )}
                    . Tap Details to check today&apos;s price.
                  </p>
                )}
                {m.confirm && (
                  <ConfirmCard
                    vendorId={m.confirm.vendorId}
                    since={m.at}
                    onChange={() => send("Show me something else")}
                  />
                )}
                {/* Quick replies only on the latest Bestyy message. */}
                {m.quick && m.id === lastBestie?.id && !typing && (
                  <div
                    className="flex flex-wrap gap-2"
                    role="group"
                    aria-label="Quick replies"
                  >
                    {m.quick.map((q) => (
                      <Chip
                        tone="suggest"
                        key={q.label}
                        onClick={() =>
                          q.action === "area"
                            ? openPicker()
                            : send(q.send ?? q.label)
                        }
                      >
                        {q.label}
                      </Chip>
                    ))}
                  </div>
                )}
              </div>
            ),
          )}

          {typing && <TypingBubble />}
          <div ref={endRef} className="scroll-mb-40" />
        </div>

        {/* Composer: stays above the tab bar on phones */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            send(text);
          }}
          className="sticky bottom-[calc(4.25rem+env(safe-area-inset-bottom))] z-20 -mx-4 flex gap-2 bg-cream-100 px-4 pt-2 pb-3 md:bottom-0 md:mx-0 md:px-0 lg:pb-6"
        >
          <label htmlFor="chat-input" className="sr-only">
            Message Bestyy
          </label>
          <div className="relative flex min-w-0 flex-1 gap-2">
            <input
              id="chat-input"
              value={text}
              onChange={(e) => setText(e.target.value)}
              autoComplete="off"
              enterKeyHint="send"
              placeholder={CHAT_COPY.placeholder}
              className="h-12 min-w-0 flex-1 rounded-control border border-ink/10 bg-white px-4 text-[15px] font-medium text-ink shadow-card placeholder:text-ink-muted focus:border-primary-600 focus:outline-none lg:h-14 lg:rounded-box lg:pr-16 lg:text-base"
            />
            <button
              type="submit"
              aria-label="Send"
              disabled={!text.trim() || typing}
              className="flex size-12 shrink-0 items-center justify-center rounded-control bg-bz-deep text-white transition lg:absolute lg:top-1/2 lg:right-2 lg:size-10 lg:-translate-y-1/2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bz-deep active:scale-95 disabled:bg-neutral-200 disabled:text-neutral-600"
            >
              <Send aria-hidden className="size-5" />
            </button>
          </div>
        </form>

        <ChatsSheet
          open={chatsOpen}
          onClose={() => setChatsOpen(false)}
          chats={chats}
          activeId={activeId}
          now={now}
          onOpen={openChat}
          onNew={newChat}
          onRename={rename}
          onTogglePin={togglePin}
          onDelete={(id) => {
            if (id === chatId.current) newChat();
            remove(id);
          }}
        />
      </div>
    </div>
  );
}
