"use client";

import { useCallback, useMemo } from "react";
import type { Query, Quick } from "./chatEngine";
import type { Listing } from "./mock/listings";
import type { Dish } from "./types";
import type { Vertical } from "./verticals";
import { useStoredState } from "./useStoredState";

/**
 * Saved Bestyy conversations, in this browser (localStorage). MOCK persistence: the real app
 * keeps chats on the server. The outcome shown in the list ("✓ Ordered ₦X") is NOT stored: it is
 * worked out from the orders, so it can't go out of date.
 */
export type StoredMsg = {
  id: number;
  role: "user" | "bestie";
  text?: string;
  options?: Dish[];
  /** Shop, Stay and Watch results. */
  listings?: Listing[];
  /** The budget the listing results were measured against. */
  budget?: number;
  quick?: Quick[];
  confirm?: { vendorId: string };
  /** When the message was sent (ms). Old option cards show "Prices from …"; confirm cards find their order by it. */
  at: number;
};

export type Chat = {
  id: string;
  title: string;
  pinned: boolean;
  createdAt: number;
  updatedAt: number;
  /** The budget in force when the chat was last saved. */
  budget: number | null;
  /** Which part of Bestyy this chat was about (missing = Eat). */
  vertical?: Vertical;
  messages: StoredMsg[];
  /** The engine's memory of the conversation, so follow-ups still work after reopening. */
  last?: Query;
  shown: string[];
};

const KEY = "bestie.chats";
const MAX_CHATS = 30;

/** Auto title from the first thing the person said: "₦2,000 lunch near me". */
export function chatTitle(firstMessage: string) {
  const t = firstMessage.trim().replace(/\s+/g, " ");
  return t.length > 38 ? `${t.slice(0, 37).trimEnd()}…` : t || "New chat";
}

function readAll(): Chat[] {
  try {
    const parsed = JSON.parse(window.localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(parsed) ? (parsed as Chat[]) : [];
  } catch {
    return [];
  }
}

export function useChats() {
  const [raw, setRaw] = useStoredState(KEY, "[]");

  // Newest activity first (pinned ones are grouped by the list screen).
  const chats = useMemo<Chat[]>(() => {
    try {
      const parsed = JSON.parse(raw ?? "[]");
      return Array.isArray(parsed)
        ? (parsed as Chat[]).sort((a, b) => b.updatedAt - a.updatedAt)
        : [];
    } catch {
      return [];
    }
  }, [raw]);

  /** Always starts from what is stored right now, so two quick writes don't overwrite each other. */
  const write = useCallback(
    (change: (all: Chat[]) => Chat[]) => {
      let next = change(readAll());
      if (next.length > MAX_CHATS) {
        // Keep pinned chats; drop the oldest others.
        const keep = [...next]
          .sort(
            (a, b) =>
              Number(b.pinned) - Number(a.pinned) || b.updatedAt - a.updatedAt,
          )
          .slice(0, MAX_CHATS);
        next = next.filter((c) => keep.includes(c));
      }
      setRaw(JSON.stringify(next));
    },
    [setRaw],
  );

  const upsert = useCallback(
    (chat: Chat) =>
      write((all) =>
        all.some((c) => c.id === chat.id)
          ? all.map((c) => (c.id === chat.id ? chat : c))
          : [chat, ...all],
      ),
    [write],
  );
  const rename = useCallback(
    (id: string, title: string) =>
      write((all) =>
        all.map((c) =>
          c.id === id ? { ...c, title: title.trim() || c.title } : c,
        ),
      ),
    [write],
  );
  const togglePin = useCallback(
    (id: string) =>
      write((all) =>
        all.map((c) => (c.id === id ? { ...c, pinned: !c.pinned } : c)),
      ),
    [write],
  );
  const remove = useCallback(
    (id: string) => write((all) => all.filter((c) => c.id !== id)),
    [write],
  );

  return { chats, upsert, rename, togglePin, remove };
}
