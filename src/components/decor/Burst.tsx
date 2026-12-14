/**
 * One-shot celebration effects, CSS only (≤1.2s) and hidden for reduced motion.
 * Fixed piece layouts keep render pure; the parent positions the burst (it fills its box).
 */
export type BurstVariant = "goal" | "level" | "perfect" | "badge";

const CATS = [
  "everyday",
  "genz",
  "internet",
  "dating",
  "friends",
  "reactions",
  "gaming",
  "sentences",
];
const color = (i: number) => `var(--cat-${CATS[i % CATS.length]})`;

const radial = (n: number, near: number, far: number, offset = 0) =>
  Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2 + offset + (i % 2 ? 0.17 : 0);
    const d = i % 3 === 0 ? far : i % 3 === 1 ? near : (near + far) / 2;
    return {
      dx: Math.round(Math.cos(a) * d),
      dy: Math.round(Math.sin(a) * d),
      rot: (i * 53) % 360,
    };
  });

const GOAL = radial(18, 96, 150);
const LEVEL = radial(8, 70, 70, Math.PI / 8);
const BADGE = radial(6, 34, 46, 0.3);
const PERFECT = Array.from({ length: 14 }, (_, i) => ({
  x: Math.round(((i + 0.5) / 14) * 100),
  delay: (i * 37) % 220,
  sway: i % 2 ? 14 : -14,
  rot: ((i * 41) % 90) - 45,
}));

const STAR =
  "M12 1.5l3 7 7.5.6-5.7 4.9 1.8 7.4L12 17.5l-6.6 3.9 1.8-7.4L1.5 9.1 9 8.5z";
const SPARK =
  "M12 0c.8 6.2 5 10.4 12 12-7 1.6-11.2 5.8-12 12-.8-6.2-5-10.4-12-12C7 10.4 11.2 6.2 12 0z";

const vars = (o: Record<string, string | number>) =>
  Object.fromEntries(
    Object.entries(o).map(([k, v]) => [
      `--${k}`,
      typeof v === "number" ? `${v}px` : v,
    ]),
  ) as React.CSSProperties;

export function Burst({
  variant,
  className = "",
}: {
  variant: BurstVariant;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      data-testid="burst"
      data-variant={variant}
      className={`burst pointer-events-none absolute inset-0 ${className}`}
    >
      {variant === "goal" &&
        GOAL.map((p, i) => (
          <span
            key={i}
            className={`burst-piece absolute left-1/2 top-1/2 border border-ink ${
              i % 3 === 0
                ? "size-2 rounded-full"
                : i % 3 === 1
                  ? "h-3.5 w-1.5 rounded-[2px]"
                  : "size-2 rounded-[2px]"
            }`}
            style={{
              background: color(i),
              ...vars({ dx: p.dx, dy: p.dy, rot: `${p.rot}deg` }),
            }}
          />
        ))}
      {variant === "level" && (
        <>
          <span className="burst-ring absolute left-1/2 top-1/2 size-16 rounded-full border-4 border-accent" />
          {LEVEL.map((p, i) => (
            <svg
              key={i}
              viewBox="0 0 24 24"
              className="burst-piece absolute left-1/2 top-1/2 size-4"
              style={vars({ dx: p.dx, dy: p.dy, rot: `${p.rot}deg` })}
            >
              <path
                d={STAR}
                fill={i % 2 ? "var(--accent)" : color(i)}
                stroke="var(--cat-ink)"
                strokeWidth="1.5"
                strokeLinejoin="round"
              />
            </svg>
          ))}
        </>
      )}
      {variant === "badge" &&
        BADGE.map((p, i) => (
          <svg
            key={i}
            viewBox="0 0 24 24"
            className="burst-spark absolute left-1/2 top-1/2 size-3"
            style={{
              ...vars({ dx: p.dx, dy: p.dy }),
              animationDelay: `${i * 60}ms`,
            }}
          >
            <path
              d={SPARK}
              fill="var(--accent)"
              stroke="var(--cat-ink)"
              strokeWidth="1.2"
            />
          </svg>
        ))}
      {variant === "perfect" &&
        PERFECT.map((p, i) => (
          <span
            key={i}
            className="burst-ribbon absolute top-0 h-4 w-1.5 rounded-full border border-ink"
            style={{
              left: `${p.x}%`,
              background: color(i),
              animationDelay: `${p.delay}ms`,
              ...vars({ sway: p.sway, rot: `${p.rot}deg` }),
            }}
          />
        ))}
    </span>
  );
}
