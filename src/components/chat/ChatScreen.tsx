"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { ChevronDown, History, MapPin, Send, SquarePen } from "lucide-react";
import { useArea } from "@/components/area/AreaProvider";
import { useBasket } from "@/components/basket/BasketProvider";
import { useBudget } from "@/components/budget/BudgetProvider";
import { LogoMark } from "@/components/brand/Logo";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { answer, MAX_BUDGET, MIN_BUDGET, type Query } from "@/lib/chatEngine";
import { chatTitle, useChats, type StoredMsg } from "@/lib/chats";
import { formatNaira, formatNairaShort } from "@/lib/format";
import { MOCK_EPOCH, getDishes } from "@/lib/mock/queries";
import { placedLabel } from "@/lib/orders";
import type { Dish } from "@/lib/types";
import { useNow } from "@/lib/useNow";
import { ChatsSheet } from "./ChatsSheet";
import { ConfirmCard, OptionCard, TypingBubble } from "./ChatParts";

type Msg = StoredMsg;

/** Option cards older than this show "Prices from …" (prices and stock move). */
const STALE_MS = 30 * 60 * 1000;

const STARTERS: { label: string; send: string }[] = [
  { label: "₦2,000 lunch near me", send: "₦2,000 lunch near me" },
  { label: "Something filling ₦3k", send: "Something filling ₦3k" },
  { label: "Breakfast under ₦1,000", send: "Breakfast under ₦1,000" },
  { label: "Cheapest swallow near me", send: "Cheapest swallow near me" },
];

function BudgetSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { budget, setBudget } = useBudget();
  const [draft, setDraft] = useState("");
  const n = Number(draft.replace(/\D/g, ""));
  const valid = n >= MIN_BUDGET && n <= MAX_BUDGET;
  useEffect(() => {
    if (open) setDraft(budget !== null ? String(budget) : ""); // eslint-disable-line react-hooks/set-state-in-effect -- reset when opened
  }, [open, budget]);
  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title="Your budget"
      footer={
        <div className="flex flex-col gap-2">
          <Button
            fullWidth
            size="lg"
            disabled={!valid}
            onClick={() => {
              setBudget(n);
              onClose();
            }}
          >
            {valid ? `Use ${formatNaira(n)}` : "Enter an amount"}
          </Button>
          {budget !== null && (
            <Button
              fullWidth
              variant="ghost"
              onClick={() => {
                setBudget(null);
                onClose();
              }}
            >
              Clear budget
            </Button>
          )}
        </div>
      }
    >
      <div className="flex flex-col gap-3">
        <div className="flex gap-1.5" role="group" aria-label="Quick budgets">
          {[1500, 3000, 5000].map((v) => (
            <Chip key={v} className="flex-1" selected={n === v} aria-label={formatNaira(v)} onClick={() => setDraft(String(v))}>
              {formatNairaShort(v)}
            </Chip>
          ))}
        </div>
        <label className="flex flex-col gap-1.5">
          <span className="text-sm font-semibold text-ink">Amount</span>
          <span className="flex h-12 items-center gap-1 rounded-control border border-neutral-300 bg-white px-3 focus-within:border-primary-600">
            <span aria-hidden className="text-lg font-extrabold text-ink-muted">
              ₦
            </span>
            <input
              inputMode="numeric"
              autoComplete="off"
              placeholder="2,000"
              value={draft ? new Intl.NumberFormat("en-NG").format(Number(draft.replace(/\D/g, ""))) : ""}
              onChange={(e) => setDraft(e.target.value.replace(/\D/g, "").slice(0, 6))}
              className="w-full bg-transparent text-lg font-extrabold tabular-nums text-ink placeholder:font-medium placeholder:text-neutral-400 focus:outline-none"
            />
          </span>
          <span className="text-xs text-ink-muted">
            {formatNaira(MIN_BUDGET)} to {formatNaira(MAX_BUDGET)}. Delivery counts toward it.
          </span>
        </label>
      </div>
    </BottomSheet>
  );
}

export function ChatScreen() {
  const { area, openPicker } = useArea();
  const { budget, setBudget } = useBudget();
  const { add } = useBasket();
  const now = useNow() ?? MOCK_EPOCH;
  const params = useSearchParams();
  const fromHome = params.get("budget");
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
  const [budgetOpen, setBudgetOpen] = useState(false);
  const nextId = useRef(1);
  const last = useRef<Query | undefined>(undefined);
  const shown = useRef<string[]>([]);
  const awaitingArea = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const endRef = useRef<HTMLDivElement>(null);

  // Budget handed over from Home (?budget=3000).
  useEffect(() => {
    const n = Number(fromHome);
    if (n >= MIN_BUDGET && n <= MAX_BUDGET) setBudget(n);
  }, [fromHome, setBudget]);

  useEffect(() => () => clearTimeout(timer.current), []);

  // Keep the newest message in view.
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    endRef.current?.scrollIntoView({ block: "end", behavior: reduce ? "auto" : "smooth" });
  }, [messages, typing]);

  const push = (m: Omit<Msg, "id" | "at">) => setMessages((prev) => [...prev, { ...m, id: nextId.current++, at: Date.now() }]);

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
      title: prev?.title ?? chatTitle(messages.find((m) => m.role === "user")?.text ?? ""),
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
    nextId.current = Math.max(0, ...c.messages.map((m) => m.id)) + 1;
    awaitingArea.current = false;
    resumed.current = true;
  }

  // Pick up where the last conversation left off (once).
  useEffect(() => {
    if (resumed.current || chatId.current || messages.length > 0 || chats.length === 0) return;
    resumed.current = true;
    openChat(chats[0].id);
    // openChat reads the latest chats from a ref; only a change in the saved list should trigger this.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chats]);

  /** `shownText` is what appears in the bubble; `askText` is what Bestyy reads (they differ for quick actions). */
  function send(shownText: string, askText = shownText) {
    const t = shownText.trim();
    if (!t || typing) return;
    ensureChat();
    push({ role: "user", text: t });
    setText("");
    setTyping(true);
    const reply = answer(askText, {
      budget,
      areaName: area?.name,
      dishes: getDishes(area?.id, now),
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
        push({ role: "bestie", text: reply.text, options: reply.options, quick: reply.quick });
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
        quick: [{ label: "Show me something else", send: "Show me something else" }],
      });
      return;
    }
    add(live);
    const priceNote = live.price !== dish.price ? ` The price is now ${formatNaira(live.price)}.` : "";
    push({ role: "bestie", text: `Added ${live.name} from ${live.vendorName}.${priceNote} Here's what that order comes to:`, confirm: { vendorId: live.vendorId } });
  }

  function newChat() {
    clearTimeout(timer.current);
    setMessages([]);
    setTyping(false);
    chatId.current = null;
    setActiveId(null);
    resumed.current = true;
    last.current = undefined;
    shown.current = [];
    awaitingArea.current = false;
  }

  const lastBestie = [...messages].reverse().find((m) => m.role === "bestie");

  return (
    <div className="mx-auto flex min-h-[calc(100dvh-7.5rem)] w-full max-w-3xl flex-col md:min-h-[calc(100dvh-9rem)]">
      {/* Header */}
      <header className="flex flex-col gap-3 pb-3">
        <div className="flex items-center gap-3">
          <LogoMark size={40} />
          <div className="min-w-0 flex-1">
            <h1 className="text-[20px] leading-tight font-extrabold tracking-tight text-ink">Bestyy</h1>
            <p className="text-xs text-ink-muted">Demo mode · replies are simulated</p>
          </div>
          {(chats.length > 0 || messages.length > 0) && (
            <button
              type="button"
              onClick={() => setChatsOpen(true)}
              aria-haspopup="dialog"
              className="inline-flex h-10 items-center gap-1.5 rounded-control px-3 text-sm font-extrabold text-primary-700 focus-visible:outline-2 focus-visible:outline-primary-600"
            >
              <History aria-hidden className="size-4" />
              Chats
            </button>
          )}
          {messages.length > 0 && (
            <button
              type="button"
              onClick={newChat}
              className="inline-flex h-10 items-center gap-1.5 rounded-control px-3 text-sm font-extrabold text-primary-700 focus-visible:outline-2 focus-visible:outline-primary-600"
            >
              <SquarePen aria-hidden className="size-4" />
              <span className="max-sm:sr-only">New chat</span>
            </button>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={openPicker}
            aria-label={area ? `Area: ${area.name}. Change` : "Choose your area"}
            className="inline-flex h-9 items-center gap-1.5 rounded-button bg-white px-3 text-[13px] font-bold text-ink shadow-card focus-visible:outline-2 focus-visible:outline-primary-600"
          >
            <MapPin aria-hidden className="size-4 text-ink-muted" />
            {area?.name ?? "Choose area"}
            <ChevronDown aria-hidden className="size-4 text-ink-muted" />
          </button>
          <button
            type="button"
            onClick={() => setBudgetOpen(true)}
            aria-label={budget !== null ? `Budget: ${formatNaira(budget)}. Change` : "Set a budget"}
            className="inline-flex h-9 items-center gap-1.5 rounded-button bg-white px-3 text-[13px] font-bold text-ink shadow-card tabular-nums focus-visible:outline-2 focus-visible:outline-primary-600"
          >
            <span aria-hidden className="text-ink-muted">₦</span>
            {budget !== null ? new Intl.NumberFormat("en-NG").format(budget) : "Set budget"}
            <ChevronDown aria-hidden className="size-4 text-ink-muted" />
          </button>
        </div>
      </header>

      {/* Conversation */}
      <div role="log" aria-label="Conversation with Bestyy" aria-live="polite" className="flex flex-1 flex-col gap-3 py-2">
        <div className="max-w-[88%] rounded-card bg-white px-4 py-3 text-[15px] leading-relaxed text-ink shadow-card">
          Hi! I&apos;m Bestyy. Tell me your budget and what you&apos;re craving, and I&apos;ll find food that fits, delivery included.
        </div>

        {messages.length === 0 && (
          <div className="flex flex-wrap gap-2" role="group" aria-label="Suggestions">
            {STARTERS.map((s) => (
              <Chip tone="suggest" key={s.label} onClick={() => send(s.send)}>
                {s.label}
              </Chip>
            ))}
          </div>
        )}

        {messages.map((m) =>
          m.role === "user" ? (
            <div key={m.id} className="ml-auto max-w-[85%] rounded-card bg-brand-gradient px-4 py-3 text-[15px] leading-snug font-semibold text-cream-100">
              {m.text}
            </div>
          ) : (
            <div key={m.id} className="flex flex-col gap-3">
              {m.text && (
                <div className="max-w-[88%] rounded-card bg-white px-4 py-3 text-[15px] leading-relaxed text-ink shadow-card">{m.text}</div>
              )}
              {m.options && (
                <ul className="flex flex-col gap-3">
                  {m.options.map((o) => (
                    <OptionCard key={o.id} dish={o} onChoose={choose} />
                  ))}
                </ul>
              )}
              {m.options && now - m.at > STALE_MS && (
                <p className="text-xs text-ink-muted">Prices from {placedLabel(m.at, now).replace(/^(Today|Yesterday)/, (w) => w.toLowerCase())}. Tap Details to check today&apos;s price.</p>
              )}
              {m.confirm && <ConfirmCard vendorId={m.confirm.vendorId} since={m.at} onChange={() => send("Show me something else")} />}
              {/* Quick replies only on the latest Bestyy message. */}
              {m.quick && m.id === lastBestie?.id && !typing && (
                <div className="flex flex-wrap gap-2" role="group" aria-label="Quick replies">
                  {m.quick.map((q) => (
                    <Chip tone="suggest" key={q.label} onClick={() => (q.action === "area" ? openPicker() : send(q.send ?? q.label))}>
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
        className="sticky bottom-[calc(4.25rem+env(safe-area-inset-bottom))] z-20 -mx-4 flex gap-2 bg-cream-100 px-4 pt-2 pb-3 md:bottom-0 md:mx-0 md:px-0"
      >
        <label htmlFor="chat-input" className="sr-only">
          Message Bestyy
        </label>
        <input
          id="chat-input"
          value={text}
          onChange={(e) => setText(e.target.value)}
          autoComplete="off"
          enterKeyHint="send"
          placeholder="Try “₦2,000 jollof near me”"
          className="h-12 min-w-0 flex-1 rounded-control border border-neutral-300 bg-white px-4 text-[15px] font-medium text-ink shadow-card placeholder:text-neutral-500 focus:border-primary-600 focus:outline-none"
        />
        <button
          type="submit"
          aria-label="Send"
          disabled={!text.trim() || typing}
          className="flex size-12 shrink-0 items-center justify-center rounded-control bg-brand-gradient text-cream-100 transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600 active:scale-95 disabled:bg-none disabled:bg-neutral-200 disabled:text-neutral-600"
        >
          <Send aria-hidden className="size-5" />
        </button>
      </form>

      <BudgetSheet open={budgetOpen} onClose={() => setBudgetOpen(false)} />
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
  );
}
