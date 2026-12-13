import type { ButtonHTMLAttributes } from "react";

type Variant = "primary" | "secondary";

const VARIANTS: Record<Variant, string> = {
  primary:
    "border-2 border-ink bg-accent text-on-accent shadow-block block-press",
  secondary: "border border-border bg-surface text-ink press",
};

export function Button({
  variant = "secondary",
  className = "",
  type = "button",
  loading = false,
  disabled,
  children,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; loading?: boolean }) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={`relative inline-flex min-h-11 items-center justify-center gap-2 rounded-button px-4 text-body font-semibold ${VARIANTS[variant]} ${className}`}
      {...rest}
    >
      {/* Label stays in layout (just invisible) so the width never changes. */}
      <span className={`inline-flex items-center justify-center gap-2 ${loading ? "invisible" : ""}`}>
        {children}
      </span>
      {loading && (
        <span
          data-testid="btn-spinner"
          aria-hidden="true"
          className="spinner absolute left-1/2 top-1/2 -ml-2.5 -mt-2.5 size-5"
        />
      )}
    </button>
  );
}
