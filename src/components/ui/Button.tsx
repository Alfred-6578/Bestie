import type { ButtonHTMLAttributes, ReactNode } from "react";

type Variant = "primary" | "secondary" | "ghost";
type Size = "md" | "lg";

const base =
  "inline-flex items-center justify-center gap-2 rounded-button font-bold transition " +
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bz-deep " +
  "disabled:pointer-events-none active:scale-[0.98]";

const variants: Record<Variant, string> = {
  // Same green as the landing page: flat deep green (bz-deep) with white bold text (6.4:1), pressed bz-ink. No gradient, no hover colour change.
  primary:
    "bg-bz-deep text-white active:bg-bz-ink disabled:bg-neutral-200 disabled:text-neutral-600",
  secondary:
    "border-2 border-bz-deep bg-white text-bz-deep " +
    "disabled:border-neutral-200 disabled:text-neutral-600",
  ghost: "text-bz-deep disabled:text-neutral-600",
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
  return [base, variants[variant], sizes[size], fullWidth ? "w-full" : ""].join(
    " ",
  );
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
