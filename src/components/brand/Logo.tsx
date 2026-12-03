/**
 * Bestie logo mark: teal circle with a white "b" and a smile. Drawn as an SVG (traced from the
 * supplied 56px PNG, kept in design-sources/brand) so it stays sharp at any size.
 * Same artwork lives in public/brand/logo-mark.svg and app/icon.svg (the favicon).
 */
export function LogoMark({ size = 28 }: { size?: number }) {
  return (
    <svg aria-hidden width={size} height={size} viewBox="0 0 54 54" className="shrink-0">
      <circle cx="27" cy="27" r="27" fill="#23c7b2" />
      <circle cx="26.9" cy="26.6" r="9.4" fill="none" stroke="#fff" strokeWidth="5" />
      <path d="M14.8 8.1C17.6 9.6 20.2 11.6 20.2 15.2V26.6H14.8Z" fill="#fff" />
      <path d="M17 40.2Q27 45.4 36.8 40.2" fill="none" stroke="#fff" strokeWidth="3.2" />
    </svg>
  );
}

/** Mark + wordmark. */
export function Logo() {
  return (
    <span className="inline-flex items-center gap-2">
      <LogoMark />
      <span className="text-xl font-extrabold tracking-tight text-ink">Bestie</span>
    </span>
  );
}
