import type { ButtonHTMLAttributes, ReactNode } from "react";

type Variant = "primary" | "secondary" | "ghost";
type Size = "md" | "lg";

const base =
  "inline-flex items-center justify-center gap-2 rounded-button font-bold transition " +
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600 " +
  "disabled:pointer-events-none active:scale-[0.98]";

const variants: Record<Variant, string> = {
  // Logo-turquoise gradient (primary-300 to 500, see bg-brand-gradient) with soft white (cream-100) bold text, by user choice (~2:1, below WCAG; primary-600 is the passing fallback); pressed primary-500. No hover colour change.
  primary:
    "bg-brand-gradient text-cream-100 active:bg-none active:bg-primary-500 " +
    "disabled:bg-none disabled:bg-neutral-200 disabled:text-neutral-600",
  secondary:
    "border border-primary-600 bg-white text-primary-600 " +
    "disabled:border-neutral-200 disabled:text-neutral-600",
  ghost: "text-primary-600 disabled:text-neutral-600",
};

const sizes: Record<Size, string> = {
  md: "h-11 px-5 text-sm", // 44px: minimum comfortable tap target
  lg: "h-13 px-6 text-base",
};

/** Shared class builder so a Next <Link> can look exactly like a Button. */
export function buttonClasses({
  variant = "primary",
  size = "md",
  fullWidth = false,
}: { variant?: Variant; size?: Size; fullWidth?: boolean } = {}): string {
  return [base, variants[variant], sizes[size], fullWidth ? "w-full" : ""].join(" ");
}

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  size?: Size;
  fullWidth?: boolean;
  /** Shows a spinner, disables the button and sets aria-busy. */
  loading?: boolean;
  children: ReactNode;
};

export function Button({
  variant,
  size,
  fullWidth,
  loading = false,
  disabled,
  className = "",
  type = "button",
  children,
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={`${buttonClasses({ variant, size, fullWidth })} ${className}`}
      {...rest}
    >
      {loading && (
        <span
          aria-hidden
          className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent"
        />
      )}
      {children}
    </button>
  );
}
