/** Grey pulsing placeholder shown while content loads. Decorative, so hidden from screen readers. */
export function Skeleton({ className = "" }: { className?: string }) {
  return <div aria-hidden className={`animate-pulse rounded-tag bg-neutral-200 ${className}`} />;
}
