import type { ButtonHTMLAttributes, ReactNode } from "react";

type ChipProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> & {
  selected?: boolean;
  /** "dark" sits on the deep-teal budget hero. "suggest" is a one-tap suggestion (teal outline = tappable), not a toggle. */
  tone?: "light" | "dark" | "suggest";
  children: ReactNode;
};

/** Selectable option (6px corners, scale "S"): budget amounts, filters, chat quick replies. */
export function Chip({ selected = false, tone = "light", className = "", type = "button", children, ...rest }: ChipProps) {
  const colours =
    tone === "suggest"
      ? "border border-primary-600 bg-white text-primary-700 active:bg-primary-alpha-10"
      : tone === "dark"
      ? selected
        ? "bg-white text-primary-900"
        : "bg-[#0e463d] text-white"
      : selected
        ? "bg-ink text-white"
        : "bg-white text-ink shadow-card hover:shadow-float";
  return (
    <button
      type={type}
      // Suggestions fire an action once; only real toggles announce a pressed state.
      aria-pressed={tone === "suggest" ? undefined : selected}
      className={`inline-flex ${tone === "suggest" ? "min-h-10 py-1.5" : "h-9"} shrink-0 items-center justify-center rounded-button px-4 text-[13px] font-bold whitespace-nowrap tabular-nums transition active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 ${
        tone === "dark" ? "focus-visible:outline-white" : "focus-visible:outline-primary-600"
      } ${colours} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}
