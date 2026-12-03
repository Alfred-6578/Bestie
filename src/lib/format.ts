const nairaFormatter = new Intl.NumberFormat("en-NG", {
  style: "currency",
  currency: "NGN",
  currencyDisplay: "narrowSymbol",
  maximumFractionDigits: 0,
});

/** 2500 → "₦2,500". Whole naira only; kobo is never shown in this app. */
export function formatNaira(amount: number): string {
  return nairaFormatter.format(Math.round(amount));
}

/** 1500 → "₦1.5k", 3000 → "₦3k". For compact chips only; use formatNaira everywhere else. */
export function formatNairaShort(amount: number): string {
  if (amount < 1000) return formatNaira(amount);
  const k = amount / 1000;
  return `₦${Number.isInteger(k) ? k : k.toFixed(1)}k`;
}

/**
 * "Updated 40m ago" style label. `now` is required: in components, get it from useNow()
 * (or use <TimeAgo />) so prerendered HTML never contains a stale server time.
 */
export function timeAgo(isoDate: string, now: Date): string {
  const minutes = Math.max(0, Math.floor((now.getTime() - new Date(isoDate).getTime()) / 60000));
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

/** 0.6 → "0.6 km", 0.25 → "250 m". */
export function formatDistance(km: number): string {
  return km < 0.5 ? `${Math.round(km * 1000)} m` : `${km.toFixed(1)} km`;
}

/** "19:00" → "7pm", "07:30" → "7:30am", "12:00" → "12pm". */
export function formatClock(hhmm: string): string {
  const [h, m] = hhmm.split(":").map(Number);
  const suffix = h < 12 ? "am" : "pm";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}${m ? `:${String(m).padStart(2, "0")}` : ""}${suffix}`;
}

/**
 * Minutes from `now` until a same-day "HH:MM" time, in the browser's local time.
 * Negative once it has passed.
 */
export function minutesUntil(hhmm: string, now: number): number {
  const [h, m] = hhmm.split(":").map(Number);
  const d = new Date(now);
  return h * 60 + m - (d.getHours() * 60 + d.getMinutes());
}

/** "8 meals" / "1 meal". */
export const meals = (n: number) => `${n} ${n === 1 ? "meal" : "meals"}`;
