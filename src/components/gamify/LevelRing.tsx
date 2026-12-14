/** Level number inside a ring that fills with XP progress towards the next level. */
export function LevelRing({ level, into, need, size = 30 }: { level: number; into: number; need: number; size?: number }) {
  const r = 15;
  const c = 2 * Math.PI * r;
  const p = need > 0 ? Math.min(1, into / need) : 0;
  return (
    <svg viewBox="0 0 36 36" width={size} height={size} aria-hidden="true" className="shrink-0">
      <circle cx="18" cy="18" r={r} fill="var(--surface)" stroke="var(--border)" strokeWidth="3.5" />
      <circle
        cx="18"
        cy="18"
        r={r}
        fill="none"
        stroke="var(--ring-progress)"
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeDasharray={c}
        strokeDashoffset={c * (1 - p)}
        transform="rotate(-90 18 18)"
        className="level-ring-arc"
      />
      <text
        x="18"
        y="18"
        textAnchor="middle"
        dominantBaseline="central"
        fill="var(--ink)"
        fontFamily="var(--font-heading)"
        fontWeight={700}
        fontSize={level > 99 ? 10 : 14}
      >
        {level}
      </text>
    </svg>
  );
}
