import type { ReactNode } from "react";

/** Shared frame for the custom icon set: 24×24, round caps/joins, stroke 2.25, currentColor ink. */
export function Svg({
  size,
  className,
  children,
  strokeWidth = 2.25,
}: {
  size: number;
  className?: string;
  children: ReactNode;
  strokeWidth?: number;
}) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      {children}
    </svg>
  );
}
