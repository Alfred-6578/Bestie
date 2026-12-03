"use client";

import { useSyncExternalStore } from "react";

/**
 * Current time, rounded to the minute, for "Updated 40m ago" style labels.
 * Returns null during server rendering/prerendering (pages are built ahead of time, so a
 * server-computed "40m ago" would be stale), then the real time in the browser,
 * refreshing every minute.
 */
const MINUTE = 60_000;

function subscribe(callback: () => void) {
  const id = window.setInterval(callback, MINUTE);
  return () => window.clearInterval(id);
}

// Rounded to the minute so repeated reads within a minute return the same value.
const getSnapshot = () => Math.floor(Date.now() / MINUTE) * MINUTE;
const getServerSnapshot = () => null;

export function useNow(): number | null {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
