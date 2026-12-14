import type { ReactElement } from "react";
import type { Category } from "@/content/schema";

/**
 * Die-cut category sticker. Every sticker is a shape drawn twice: a thick white "paper" edge
 * behind, then the category fill with a fixed dark outline (a real sticker looks the same in dark mode).
 */
type Shape = (p: {
  fill: string;
  stroke: string;
  strokeWidth: number;
}) => ReactElement;

const INK = "var(--cat-ink)";

const STICKERS: Record<
  Category,
  { shape: Shape; label: string; size?: number; dy?: number; tilt: number }
> = {
  everyday: {
    shape: (p) => (
      <path
        {...p}
        d="M10 14h44a6 6 0 0 1 6 6v20a6 6 0 0 1-6 6H30l-12 10 2-10h-10a6 6 0 0 1-6-6V20a6 6 0 0 1 6-6z"
      />
    ),
    label: "fr",
    size: 20,
    dy: -2,
    tilt: -8,
  },
  genz: {
    shape: (p) => <rect {...p} x="4" y="18" width="56" height="28" rx="14" />,
    label: "no cap",
    size: 13,
    tilt: 7,
  },
  internet: {
    shape: (p) => (
      <g {...p}>
        <rect x="6" y="12" width="52" height="40" rx="6" />
        <path d="M6 22h52" fill="none" />
      </g>
    ),
    label: "lol",
    size: 18,
    dy: 5,
    tilt: -6,
  },
  dating: {
    shape: (p) => (
      <path {...p} d="M32 56 9 33a12 12 0 0 1 23-15 12 12 0 0 1 23 15z" />
    ),
    label: "rizz",
    size: 13,
    dy: -2,
    tilt: 9,
  },
  friends: {
    shape: (p) => <circle {...p} cx="32" cy="32" r="24" />,
    label: "bestie",
    size: 11,
    dy: 9,
    tilt: -10,
  },
  reactions: {
    shape: (p) => (
      <path
        {...p}
        d="M32 4l6 14 15-6-5 15 13 7-14 6 5 15-15-5-5 14-6-14-15 5 5-15-14-6 13-7-5-15 15 6z"
      />
    ),
    label: "?!",
    size: 18,
    tilt: 6,
  },
  gaming: {
    shape: (p) => (
      <path
        {...p}
        d="M18 18h28a14 14 0 0 1 12 20l-4 10a6 6 0 0 1-10 1l-5-7H25l-5 7a6 6 0 0 1-10-1l-4-10a14 14 0 0 1 12-20z"
      />
    ),
    label: "gg",
    size: 18,
    dy: -3,
    tilt: -7,
  },
  sentences: {
    shape: (p) => <rect {...p} x="8" y="8" width="48" height="48" rx="10" />,
    label: "“ ”",
    size: 26,
    dy: 8,
    tilt: 8,
  },
};

export function Sticker({
  category,
  size = 56,
  className = "",
}: {
  category: Category;
  size?: number;
  className?: string;
}) {
  const s = STICKERS[category];
  return (
    <span
      aria-hidden="true"
      data-testid="sticker"
      data-category={category}
      className={`sticker pointer-events-none inline-block ${className}`}
      style={
        {
          "--sticker-tilt": `${s.tilt}deg`,
          width: size,
          height: size,
        } as React.CSSProperties
      }
    >
      <svg
        viewBox="0 0 64 64"
        width={size}
        height={size}
        className="overflow-visible"
      >
        {s.shape({ fill: "#fff", stroke: "#fff", strokeWidth: 8 })}
        {s.shape({
          fill: `var(--cat-${category})`,
          stroke: INK,
          strokeWidth: 2,
        })}
        {category === "friends" && (
          <g fill={INK}>
            <circle cx="25" cy="27" r="2.6" />
            <circle cx="39" cy="27" r="2.6" />
            <path
              d="M24 34q8 6 16 0"
              fill="none"
              stroke={INK}
              strokeWidth="2.2"
              strokeLinecap="round"
            />
          </g>
        )}
        <text
          x="32"
          y={32 + (s.dy ?? 0)}
          textAnchor="middle"
          dominantBaseline="central"
          fill={INK}
          fontSize={s.size ?? 16}
          fontWeight={800}
          style={{ fontFamily: "var(--font-heading)" }}
        >
          {s.label}
        </text>
      </svg>
    </span>
  );
}
