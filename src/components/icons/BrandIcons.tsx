import { Svg } from "./Svg";

/** Logo: acid-green speech bubble with an ink sparkle. */
export function LogoMark({ size = 28 }: { size?: number }) {
  return (
    <Svg size={size}>
      <path
        d="M6 3.5h12a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3h-6.5L8 21v-3.5H6a3 3 0 0 1-3-3v-8a3 3 0 0 1 3-3z"
        fill="var(--accent)"
      />
      <path
        d="M12 7c.3 2.3 1.2 3.2 3.5 3.5-2.3.3-3.2 1.2-3.5 3.5-.3-2.3-1.2-3.2-3.5-3.5C10.8 10.2 11.7 9.3 12 7z"
        fill="currentColor"
        strokeWidth="1.5"
      />
    </Svg>
  );
}

/** Streak flame: warm fill when lit, hollow outline when not. */
export function StreakFlame({ size = 24, lit = true }: { size?: number; lit?: boolean }) {
  return (
    <Svg size={size}>
      <path
        d="M12 3c.5 3.2 5.5 5.6 5.5 11a5.5 5.5 0 0 1-11 0c0-2 .9-3.4 2-4.5.2 1.4.8 2.2 1.7 2.6C10 9 10.8 5.6 12 3z"
        fill={lit ? "var(--cat-dating)" : "none"}
        opacity={lit ? 1 : 0.55}
      />
    </Svg>
  );
}

/** Celebration badge: round check with a hard block shadow, like the buttons. */
export function CelebrationBadge({ size = 96 }: { size?: number }) {
  return (
    <Svg size={size} strokeWidth={1.5}>
      <circle cx="13.2" cy="13.2" r="8.8" fill="currentColor" stroke="none" />
      <circle cx="11.5" cy="11.5" r="8.8" fill="var(--accent)" />
      <path d="M7.8 11.8l2.7 2.7 5.2-5.6" strokeWidth="2.25" />
    </Svg>
  );
}
