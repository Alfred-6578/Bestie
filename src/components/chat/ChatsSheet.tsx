"use client";

import { useState } from "react";
import { MoreHorizontal, Pin, PinOff, Search, SquarePen } from "lucide-react";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { Button } from "@/components/ui/Button";
import { formatNaira } from "@/lib/format";
import { placedLabel, useOrders, type Order } from "@/lib/orders";
import type { Chat } from "@/lib/chats";

const WEEK = 7 * 24 * 60 * 60 * 1000;

/** Money spent through this chat: orders placed from its confirm cards. 0 means "No order". */
export function chatOrdered(chat: Chat, orders: Order[]): number {
  let total = 0;
  const counted = new Set<string>();
  for (const m of chat.messages) {
    if (!m.confirm) continue;
    for (const o of orders) {
      if (
        o.vendorId === m.confirm.vendorId &&
        o.placedAt >= m.at &&
        !counted.has(o.id)
      ) {
        counted.add(o.id);
        total += o.total;
      }
    }
  }
  return total;
}

type Props = {
  open: boolean;
  onClose: () => void;
  chats: Chat[];
  activeId: string | null;
  now: number;
  onOpen: (id: string) => void;
  onNew: () => void;
  onRename: (id: string, title: string) => void;
  onTogglePin: (id: string) => void;
  onDelete: (id: string) => void;
};

function Row({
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

  return (
    <li
      className={`rounded-card ${active ? "bg-primary-alpha-10" : "bg-white"} shadow-card`}
    >
      {mode === "rename" ? (
        <form
          className="flex gap-2 p-2.5"
          onSubmit={(e) => {
            e.preventDefault();
            onRename(draft);
            setMode("idle");
          }}
        >
          <label htmlFor={`rename-${chat.id}`} className="sr-only">
            Chat name
          </label>
          <input
            id={`rename-${chat.id}`}
            autoFocus
            value={draft}
            maxLength={60}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => e.key === "Escape" && setMode("idle")}
            className="h-10 min-w-0 flex-1 rounded-control border border-neutral-300 bg-white px-3 text-[15px] font-bold text-ink focus:border-primary-600 focus:outline-none"
          />
          <Button type="submit" size="md" className="h-10 px-4">
            Save
          </Button>
        </form>
      ) : (
        <div className="flex items-stretch">
          <button
            type="button"
            onClick={onOpen}
            aria-current={active ? "true" : undefined}
            className="min-w-0 flex-1 rounded-card px-3.5 py-3 text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary-600"
          >
            <span className="flex items-center gap-1.5">
              {chat.pinned && (
                <Pin
                  aria-label="Pinned"
                  className="size-3.5 shrink-0 fill-ink-muted text-ink-muted"
                />
              )}
              <span className="truncate text-[15px] font-extrabold text-ink">
                {chat.title}
              </span>
            </span>
            <span className="mt-0.5 block truncate text-xs text-ink-muted">
              {chat.budget !== null && (
                <span className="tabular-nums">
                  {formatNaira(chat.budget)} ·{" "}
                </span>
              )}
              {ordered > 0 ? (
                <span className="font-bold text-primary-700">
                  ✓ Ordered {formatNaira(ordered)}
                </span>
              ) : (
                "No order"
              )}
              {` · ${placedLabel(chat.updatedAt, now)}`}
            </span>
          </button>
          <button
            type="button"
            onClick={() => setMode(mode === "menu" ? "idle" : "menu")}
            aria-expanded={mode === "menu"}
            aria-label={`Options for ${chat.title}`}
            className="flex w-11 shrink-0 items-center justify-center rounded-r-card text-ink-muted focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary-600"
          >
            <MoreHorizontal aria-hidden className="size-5" />
          </button>
        </div>
      )}

      {mode === "menu" && (
        <div className="flex gap-1 border-t border-cream-200 p-1.5 text-[13px] font-extrabold">
          <button
            type="button"
            onClick={() => {
              onTogglePin();
              setMode("idle");
            }}
            className="flex h-9 flex-1 items-center justify-center gap-1.5 rounded-control text-ink hover:bg-cream-200 focus-visible:outline-2 focus-visible:outline-primary-600"
          >
            {chat.pinned ? (
              <PinOff aria-hidden className="size-4" />
            ) : (
              <Pin aria-hidden className="size-4" />
            )}
            {chat.pinned ? "Unpin" : "Pin"}
          </button>
          <button
            type="button"
            onClick={() => {
              setDraft(chat.title);
              setMode("rename");
            }}
            className="h-9 flex-1 rounded-control text-ink hover:bg-cream-200 focus-visible:outline-2 focus-visible:outline-primary-600"
          >
            Rename
          </button>
          <button
            type="button"
            onClick={() => setMode("delete")}
            className="h-9 flex-1 rounded-control text-warning-700 hover:bg-cream-200 focus-visible:outline-2 focus-visible:outline-primary-600"
          >
            Delete
          </button>
        </div>
      )}

      {mode === "delete" && (
        <div className="flex items-center gap-2 border-t border-cream-200 p-2.5">
          <p className="min-w-0 flex-1 text-[13px] font-semibold text-ink">
            Delete this chat?
          </p>
          <Button
            variant="secondary"
            className="h-9 px-3 text-[13px]"
            onClick={() => setMode("idle")}
          >
            Keep
          </Button>
          <Button
            className="h-9 bg-warning-700 px-3 text-[13px] active:bg-warning-700"
            onClick={onDelete}
          >
            Delete
          </Button>
        </div>
      )}
    </li>
  );
}

type ListProps = Omit<Props, "open" | "onClose" | "onNew">;

/** The chats list itself: search + Pinned · This week · Earlier. */
export function ChatsList({
  chats,
  activeId,
  now,
  onOpen,
  onRename,
  onTogglePin,
  onDelete,
}: ListProps) {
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
  const pinned = matches.filter((c) => c.pinned);
  const rest = matches.filter((c) => !c.pinned);
  const sections = [
    { id: "pinned", label: "Pinned", items: pinned },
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
    <div className="flex flex-col gap-4">
      <label className="relative block">
        <span className="sr-only">Search chats</span>
        <Search
          aria-hidden
          className="pointer-events-none absolute top-1/2 left-3 size-4.5 -translate-y-1/2 text-ink-muted"
        />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search your chats"
          className="h-11 w-full rounded-control border border-neutral-300 bg-white pr-3 pl-10 text-[15px] font-medium text-ink placeholder:text-neutral-500 focus:border-primary-600 focus:outline-none"
        />
      </label>

      {chats.length === 0 ? (
        <p className="py-6 text-center text-sm text-ink-muted">
          No chats yet. Ask Bestyy for food and it&apos;s saved here.
        </p>
      ) : sections.length === 0 ? (
        <p className="py-6 text-center text-sm text-ink-muted">
          No chats match &ldquo;{query.trim()}&rdquo;.
        </p>
      ) : (
        sections.map((s) => (
          <section key={s.id} aria-label={s.label}>
            <h3 className="mb-2 text-xs font-extrabold tracking-[0.04em] text-ink-muted uppercase">
              {s.label}
            </h3>
            <ul className="flex flex-col gap-2">
              {s.items.map((c) => (
                <Row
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
  );
}

/** Past chats in a sheet (bottom sheet on phones, modal on desktop). */
export function ChatsSheet({ open, onClose, onOpen, onNew, ...list }: Props) {
  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title="Your chats"
      footer={
        <Button
          fullWidth
          size="lg"
          onClick={() => {
            onNew();
            onClose();
          }}
        >
          <SquarePen aria-hidden className="size-4.5" />
          New chat
        </Button>
      }
    >
      <ChatsList
        {...list}
        onOpen={(id) => {
          onOpen(id);
          onClose();
        }}
      />
    </BottomSheet>
  );
}
