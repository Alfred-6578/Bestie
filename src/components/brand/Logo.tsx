/**
 * PLACEHOLDER logo mark until the vector SVG arrives from the designer:
 * a primary-400 circle with a white "b". The circle is the only fully round shape in
 * the UI besides avatars (Ledger rule), which keeps the logo distinctive.
 */
export function LogoMark({ size = 28 }: { size?: number }) {
  return (
    <span
      aria-hidden
      className="inline-grid shrink-0 place-items-center rounded-full bg-primary-400 leading-none font-extrabold text-white"
      style={{ width: size, height: size, fontSize: size * 0.58 }}
    >
      b
    </span>
  );
}

/** Mark + wordmark, used in the desktop top bar. */
export function Logo() {
  return (
    <span className="inline-flex items-center gap-2">
      <LogoMark />
      <span className="text-xl font-extrabold tracking-tight text-ink">Bestie</span>
    </span>
  );
}
