import type { ReactNode } from "react";

export type IllustrationName = "vocab" | "search" | "practice" | "offline" | "history";

// 96px spot illustrations on a 96 grid: ink outline (currentColor), one accent fill,
// a surface fill and a hard block shadow, all via CSS variables so dark theme works.
const ART: Record<IllustrationName, ReactNode> = {
  // open book
  vocab: (
    <>
      <path d="M52 22c8-5 20-5 32 0v50c-12-5-24-5-32 0z" fill="currentColor" stroke="none" transform="translate(3 3)" />
      <path d="M44 22c-8-5-20-5-32 0v50c12-5 24-5 32 0z" fill="var(--surface)" />
      <path d="M52 22c8-5 20-5 32 0v50c-12-5-24-5-32 0z" fill="var(--accent)" />
      <path d="M44 22v50M52 22v50" />
      <path d="M20 33h16M20 43h12" />
    </>
  ),
  // magnifier
  search: (
    <>
      <circle cx="43" cy="43" r="26" fill="currentColor" stroke="none" transform="translate(3 3)" />
      <circle cx="43" cy="43" r="26" fill="var(--accent)" />
      <path d="M62 62l20 20" strokeWidth="7" />
      <path d="M32 43a11 11 0 0 1 11-11" />
    </>
  ),
  // speech bubbles
  practice: (
    <>
      <path d="M16 12h44a8 8 0 0 1 8 8v22a8 8 0 0 1-8 8H40L27 62V50H16a8 8 0 0 1-8-8V20a8 8 0 0 1 8-8z" fill="currentColor" stroke="none" transform="translate(3 3)" />
      <path d="M16 12h44a8 8 0 0 1 8 8v22a8 8 0 0 1-8 8H40L27 62V50H16a8 8 0 0 1-8-8V20a8 8 0 0 1 8-8z" fill="var(--accent)" />
      <path d="M22 26h32M22 37h18" />
      <path d="M60 58h20a8 8 0 0 1 8 8v8a8 8 0 0 1-8 8h-2v7l-9-7h-9a8 8 0 0 1-8-8v-8a8 8 0 0 1 8-8z" fill="var(--surface)" />
    </>
  ),
  // wifi with a slash
  offline: (
    <>
      <circle cx="48" cy="48" r="36" fill="currentColor" stroke="none" transform="translate(3 3)" />
      <circle cx="48" cy="48" r="36" fill="var(--accent)" />
      <path d="M22 40a37 37 0 0 1 52 0M32 51a23 23 0 0 1 32 0" />
      <path d="M48 65h.01" strokeWidth="7" />
      <path d="M24 24l48 48" strokeWidth="4.5" />
    </>
  ),
  // calendar
  history: (
    <>
      <rect x="14" y="20" width="68" height="62" rx="9" fill="currentColor" stroke="none" transform="translate(3 3)" />
      <rect x="14" y="20" width="68" height="62" rx="9" fill="var(--surface)" />
      <path d="M14 38v-9a9 9 0 0 1 9-9h50a9 9 0 0 1 9 9v9z" fill="var(--accent)" />
      <path d="M14 38h68M32 12v14M64 12v14" />
      <path d="M32 54h.01M48 54h.01M64 54h.01M32 68h.01M48 68h.01" strokeWidth="6" />
    </>
  ),
};

export function Illustration({ name, size = 96 }: { name: IllustrationName; size?: number }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 96 96"
      fill="none"
      stroke="currentColor"
      strokeWidth="3.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {ART[name]}
    </svg>
  );
}
