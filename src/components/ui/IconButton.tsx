import type { ButtonHTMLAttributes } from "react";

export function IconButton({
  "aria-label": ariaLabel,
  className = "",
  type = "button",
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { "aria-label": string }) {
  return (
    <button
      type={type}
      aria-label={ariaLabel}
      className={`inline-flex size-11 items-center justify-center rounded-button text-ink transition-colors duration-(--dur-fast) ${className}`}
      {...rest}
    />
  );
}
