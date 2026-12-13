import type { ReactNode } from "react";

export function Chip({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border border-border px-3 py-0.5 text-small font-medium text-muted ${className}`}
    >
      {children}
    </span>
  );
}
