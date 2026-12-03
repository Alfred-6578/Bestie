import type { ButtonHTMLAttributes, ReactNode } from "react";

type ChipProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> & {
  selected?: boolean;
  /** "dark" sits on the deep-teal budget hero. */
  tone?: "light" | "dark";
  children: ReactNode;
};

/** Selectable option (6px corners, scale "S"): budget amounts, filters, chat quick replies. */
export function Chip({ selected = false, tone = "light", className = "", type = "button", children, ...rest }: ChipProps) {
  const colours =
    tone === "dark"
      ? selected
        ? "bg-white text-primary-900"
        : "bg-[#0e463d] text-white"
      : selected
        ? "bg-ink text-white"
        : "bg-white text-ink shadow-card hover:shadow-float";
  return (
    <button
      type={type}
      aria-pressed={selected}
      className={`inline-flex h-9 shrink-0 items-center justify-center rounded-button px-4 text-[13px] font-bold whitespace-nowrap tabular-nums transition active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 ${
        tone === "dark" ? "focus-visible:outline-white" : "focus-visible:outline-primary-600"
      } ${colours} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}
