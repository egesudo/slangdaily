import type { ButtonHTMLAttributes } from "react";

type Variant = "primary" | "secondary";

const VARIANTS: Record<Variant, string> = {
  primary:
    "border-2 border-ink bg-accent text-on-accent shadow-block block-press",
  secondary: "border border-border bg-surface text-ink",
};

export function Button({
  variant = "secondary",
  className = "",
  type = "button",
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return (
    <button
      type={type}
      className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-button px-4 text-body font-semibold ${VARIANTS[variant]} ${className}`}
      {...rest}
    />
  );
}
