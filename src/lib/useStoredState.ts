"use client";

import { useCallback, useSyncExternalStore } from "react";

/**
 * Small per-device preference stored in localStorage (chosen area, dismissed hints).
 * Not for anything that must be reliable or shared: storage can be blocked or cleared,
 * so every read/write is wrapped and the app works without it.
 *
 * Uses useSyncExternalStore so the server render and first client render agree
 * (server snapshot = fallback), and tabs stay in sync via the "storage" event.
 */
const listeners = new Set<() => void>();

function subscribe(callback: () => void) {
  listeners.add(callback);
  window.addEventListener("storage", callback);
  return () => {
    listeners.delete(callback);
    window.removeEventListener("storage", callback);
  };
}

function read(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function useStoredState(key: string, fallback: string | null = null) {
  const value = useSyncExternalStore(
    subscribe,
    () => read(key) ?? fallback,
    () => fallback,
  );

  const setValue = useCallback(
    (next: string | null) => {
      try {
        if (next === null) window.localStorage.removeItem(key);
        else window.localStorage.setItem(key, next);
      } catch {
        // Storage unavailable (private mode etc.): the change just won't persist.
      }
      listeners.forEach((l) => l());
    },
    [key],
  );

  return [value, setValue] as const;
}
