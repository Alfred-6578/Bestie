"use client";

import { timeAgo } from "@/lib/format";
import { useNow } from "@/lib/useNow";

/**
 * "40m ago" label. Renders empty on the server and fills in on the client with the real time.
 * Pass `now` to pin the clock (style guide/tests).
 */
export function TimeAgo({ iso, now, prefix = "" }: { iso: string; now?: Date; prefix?: string }) {
  const clientNow = useNow();
  const reference = now ?? (clientNow !== null ? new Date(clientNow) : null);
  if (!reference) return null;
  return (
    <>
      {prefix}
      {timeAgo(iso, reference)}
    </>
  );
}
