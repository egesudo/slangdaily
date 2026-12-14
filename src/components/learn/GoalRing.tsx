const SIZE = 20;
const STROKE = 2.5;
const R = (SIZE - STROKE) / 2 - 0.25; // 8.5
const C = 2 * Math.PI * R;

/**
 * 20px progress ring for the daily goal. The arc drains/fills via stroke-dashoffset (CSS
 * transition, see .goal-ring-arc); at done === total a check pops in the centre. Fixed box,
 * so nothing shifts. Hidden when there is no goal (total 0).
 */
export function GoalRing({ done, total }: { done: number; total: number }) {
  if (total <= 0) return null;
  const ratio = Math.min(Math.max(done / total, 0), 1);
  const complete = done >= total;
  return (
    <svg
      role="img"
      aria-label={`Günlük hedef: ${done}/${total}`}
      data-testid="goal-ring"
      data-progress={Math.round(ratio * 100) / 100}
      width={SIZE}
      height={SIZE}
      viewBox={`0 0 ${SIZE} ${SIZE}`}
      className="shrink-0"
    >
      <g transform={`rotate(-90 ${SIZE / 2} ${SIZE / 2})`} fill="none" strokeWidth={STROKE}>
        <circle cx={SIZE / 2} cy={SIZE / 2} r={R} stroke="var(--border)" />
        <circle
          data-testid="goal-ring-arc"
          className="goal-ring-arc"
          cx={SIZE / 2}
          cy={SIZE / 2}
          r={R}
          stroke="var(--ring-progress)"
          strokeLinecap="round"
          style={{ strokeDasharray: C, strokeDashoffset: C * (1 - ratio) }}
        />
      </g>
      {complete && (
        <path
          data-testid="goal-ring-check"
          className="anim-check-pop goal-ring-check"
          d="M6.5 10.4 L9 12.9 L13.8 7.6"
          fill="none"
          stroke="var(--ink)"
          strokeWidth={1.8}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
    </svg>
  );
}
