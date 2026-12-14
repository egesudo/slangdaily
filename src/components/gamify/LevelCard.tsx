import { LevelRing } from "./LevelRing";

export function LevelCard({
  level,
  title,
  into,
  need,
  total,
}: {
  level: number;
  title: string;
  into: number;
  need: number;
  total: number;
}) {
  return (
    <section
      data-testid="level-card"
      aria-label={`Seviye ${level}, ${title}`}
      className="flex items-center gap-4 rounded-card border-2 border-ink bg-surface p-4 shadow-block"
    >
      <LevelRing level={level} into={into} need={need} size={64} />
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <p className="text-micro font-semibold uppercase tracking-[0.04em] text-muted">Seviye {level}</p>
        <p className="font-heading text-h2 font-bold leading-tight">{title}</p>
        <div className="h-2 overflow-hidden rounded-full border border-ink bg-bg">
          <div className="quest-bar h-full bg-[var(--ring-progress)]" style={{ width: `${(into / need) * 100}%` }} />
        </div>
        <p className="text-small text-muted">
          <span className="font-semibold text-ink">
            {into}/{need} XP
          </span>{" "}
          · toplam {total} XP
        </p>
      </div>
    </section>
  );
}
