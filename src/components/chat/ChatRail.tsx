"use client";

import { useState } from "react";
import {
  BedDouble,
  Clapperboard,
  MoreHorizontal,
  Pin,
  PinOff,
  Search,
  ShoppingBasket,
  SquarePen,
  Utensils,
} from "lucide-react";
import { formatNaira } from "@/lib/format";
import { placedLabel, useOrders } from "@/lib/orders";
import type { Chat } from "@/lib/chats";
import { chatOrdered } from "./ChatsSheet";

const WEEK = 7 * 24 * 60 * 60 * 1000;
const AREA_ICON = {
  eat: Utensils,
  shop: ShoppingBasket,
  stay: BedDouble,
  watch: Clapperboard,
} as const;

/** What a chat was about, from the results it showed (food unless it showed shop, stay or watch listings). */
function areaOf(chat: Chat): keyof typeof AREA_ICON {
  const withListings = [...chat.messages]
    .reverse()
    .find((m) => m.listings?.length);
  return withListings?.listings?.[0].vertical ?? "eat";
}

type Props = {
  chats: Chat[];
  activeId: string | null;
  now: number;
  onOpen: (id: string) => void;
  onNew: () => void;
  onRename: (id: string, title: string) => void;
  onTogglePin: (id: string) => void;
  onDelete: (id: string) => void;
};

function RailRow({
  chat,
  active,
  now,
  ordered,
  onOpen,
  onRename,
  onTogglePin,
  onDelete,
}: {
  chat: Chat;
  active: boolean;
  now: number;
  ordered: number;
  onOpen: () => void;
  onRename: (title: string) => void;
  onTogglePin: () => void;
  onDelete: () => void;
}) {
  const [mode, setMode] = useState<"idle" | "menu" | "rename" | "delete">(
    "idle",
  );
  const [draft, setDraft] = useState(chat.title);
  const Icon = AREA_ICON[areaOf(chat)];

  if (mode === "rename") {
    return (
      <li>
        <form
          className="flex gap-1.5 p-1"
          onSubmit={(e) => {
            e.preventDefault();
            onRename(draft);
            setMode("idle");
          }}
        >
          <label htmlFor={`rail-rename-${chat.id}`} className="sr-only">
            Chat name
          </label>
          <input
            id={`rail-rename-${chat.id}`}
            autoFocus
            value={draft}
            maxLength={60}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => e.key === "Escape" && setMode("idle")}
            className="h-10 min-w-0 flex-1 rounded-control border border-ink/15 bg-white px-3 text-sm font-bold text-ink focus:border-primary-600 focus:outline-none"
          />
          <button
            type="submit"
            className="h-10 rounded-control bg-bz-deep px-3 text-sm font-extrabold text-white active:scale-95"
          >
            Save
          </button>
        </form>
      </li>
    );
  }

  return (
    <li>
      <div
        className={`group relative flex items-center rounded-control transition-colors ${active ? "bg-accent-100" : "hover:bg-cream-100"}`}
      >
        <button
          type="button"
          onClick={onOpen}
          aria-current={active ? "true" : undefined}
          className="flex min-w-0 flex-1 items-center gap-3 rounded-control px-2.5 py-2.5 text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary-600"
        >
          <span
            aria-hidden
            className={`flex size-9 shrink-0 items-center justify-center rounded-full ${active ? "bg-white text-bz-deep" : "bg-cream-200 text-bz-deep"}`}
          >
            <Icon className="size-4.5" strokeWidth={1.8} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="flex items-center gap-1.5">
              {chat.pinned && (
                <Pin
                  aria-label="Pinned"
                  className="size-3 shrink-0 fill-ink-muted text-ink-muted"
                />
              )}
              <span className="truncate text-sm font-extrabold text-ink">
                {chat.title}
              </span>
            </span>
            <span className="mt-0.5 block truncate text-xs text-ink-muted">
              {ordered > 0 && (
                <span className="font-bold text-primary-700">
                  ✓ Ordered {formatNaira(ordered)} ·{" "}
                </span>
              )}
              {placedLabel(chat.updatedAt, now)}
            </span>
          </span>
        </button>
        <button
          type="button"
          onClick={() => setMode(mode === "menu" ? "idle" : "menu")}
          aria-expanded={mode === "menu"}
          aria-label={`Options for ${chat.title}`}
          className="mr-1 flex size-8 shrink-0 items-center justify-center rounded-control text-ink-muted opacity-0 transition hover:bg-white focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-primary-600 group-focus-within:opacity-100 group-hover:opacity-100 aria-expanded:opacity-100"
        >
          <MoreHorizontal aria-hidden className="size-4.5" />
        </button>
      </div>

      {mode === "menu" && (
        <div className="mt-1 flex gap-1 rounded-control bg-cream-100 p-1 text-[13px] font-extrabold">
          <button
            type="button"
            onClick={() => {
              onTogglePin();
              setMode("idle");
            }}
            className="flex h-9 flex-1 items-center justify-center gap-1.5 rounded-control text-ink hover:bg-white focus-visible:outline-2 focus-visible:outline-primary-600"
          >
            {chat.pinned ? (
              <PinOff aria-hidden className="size-3.5" />
            ) : (
              <Pin aria-hidden className="size-3.5" />
            )}
            {chat.pinned ? "Unpin" : "Pin"}
          </button>
          <button
            type="button"
            onClick={() => {
              setDraft(chat.title);
              setMode("rename");
            }}
            className="h-9 flex-1 rounded-control text-ink hover:bg-white focus-visible:outline-2 focus-visible:outline-primary-600"
          >
            Rename
          </button>
          <button
            type="button"
            onClick={() => setMode("delete")}
            className="h-9 flex-1 rounded-control text-warning-700 hover:bg-white focus-visible:outline-2 focus-visible:outline-primary-600"
          >
            Delete
          </button>
        </div>
      )}

      {mode === "delete" && (
        <div className="mt-1 flex items-center gap-2 rounded-control bg-cream-100 p-2">
          <p className="min-w-0 flex-1 text-[13px] font-semibold text-ink">
            Delete this chat?
          </p>
          <button
            type="button"
            onClick={() => setMode("idle")}
            className="h-8 rounded-control px-3 text-[13px] font-extrabold text-ink hover:bg-white"
          >
            Keep
          </button>
          <button
            type="button"
            onClick={onDelete}
            className="h-8 rounded-control bg-warning-700 px-3 text-[13px] font-extrabold text-white active:scale-95"
          >
            Delete
          </button>
        </div>
      )}
    </li>
  );
}

/** Desktop side panel: past chats as a compact list (search, Pinned · This week · Earlier) with a New chat button on top. */
export function ChatRail({
  chats,
  activeId,
  now,
  onOpen,
  onNew,
  onRename,
  onTogglePin,
  onDelete,
}: Props) {
  const { orders } = useOrders();
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const matches = q
    ? chats.filter(
        (c) =>
          c.title.toLowerCase().includes(q) ||
          c.messages.some(
            (m) => m.role === "user" && m.text?.toLowerCase().includes(q),
          ),
      )
    : chats;
  const rest = matches.filter((c) => !c.pinned);
  const sections = [
    { id: "pinned", label: "Pinned", items: matches.filter((c) => c.pinned) },
    {
      id: "week",
      label: "This week",
      items: rest.filter((c) => now - c.updatedAt < WEEK),
    },
    {
      id: "earlier",
      label: "Earlier",
      items: rest.filter((c) => now - c.updatedAt >= WEEK),
    },
  ].filter((s) => s.items.length > 0);

  return (
    <div className="flex max-h-[calc(100dvh-7rem)] flex-col rounded-card bg-white p-3 shadow-card">
      <div className="flex items-center justify-between gap-2 px-1 pb-3">
        <h2 className="font-display text-lg font-extrabold tracking-tight text-ink">
          Chats
        </h2>
        <button
          type="button"
          onClick={onNew}
          aria-label="New chat"
          title="New chat"
          className="flex size-9 items-center justify-center rounded-control bg-accent-100 text-bz-deep transition active:scale-95 focus-visible:outline-2 focus-visible:outline-primary-600"
        >
          <SquarePen aria-hidden className="size-4.5" />
        </button>
      </div>

      {chats.length > 2 && (
        <label className="relative mb-3 block">
          <span className="sr-only">Search chats</span>
          <Search
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink-muted"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search"
            className="h-10 w-full rounded-control bg-cream-100 pr-3 pl-9 text-sm font-medium text-ink placeholder:text-ink-muted focus:outline-2 focus:outline-primary-600"
          />
        </label>
      )}

      <div className="-mx-1 min-h-0 flex-1 overflow-y-auto px-1">
        {chats.length === 0 ? (
          <p className="px-1 py-6 text-center text-sm text-ink-muted">
            Your conversations show up here.
          </p>
        ) : sections.length === 0 ? (
          <p className="px-1 py-6 text-center text-sm text-ink-muted">
            No chats match &ldquo;{query.trim()}&rdquo;.
          </p>
        ) : (
          sections.map((s) => (
            <section key={s.id} aria-label={s.label} className="mb-3 last:mb-0">
              <h3 className="px-2.5 pb-1 text-[11px] font-extrabold tracking-[0.05em] text-ink-muted uppercase">
                {s.label}
              </h3>
              <ul className="flex flex-col gap-0.5">
                {s.items.map((c) => (
                  <RailRow
                    key={c.id}
                    chat={c}
                    active={c.id === activeId}
                    now={now}
                    ordered={chatOrdered(c, orders)}
                    onOpen={() => onOpen(c.id)}
                    onRename={(t) => onRename(c.id, t)}
                    onTogglePin={() => onTogglePin(c.id)}
                    onDelete={() => onDelete(c.id)}
                  />
                ))}
              </ul>
            </section>
          ))
        )}
      </div>
    </div>
  );
}
