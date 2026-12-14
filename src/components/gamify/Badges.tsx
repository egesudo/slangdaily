import { Crown, Lock, Sparkles, Star, Zap, type LucideIcon } from "lucide-react";
import { CategoryIcon } from "@/components/icons/CategoryIcon";
import type { Badge } from "@/lib/gamify";

const MILESTONE: Record<string, { Icon: LucideIcon; bg: string }> = {
  first: { Icon: Sparkles, bg: "var(--accent)" },
  ten: { Icon: Zap, bg: "var(--flame)" },
  twentyfive: { Icon: Star, bg: "var(--cat-reactions)" },
  all: { Icon: Crown, bg: "var(--cat-friends)" },
};

/** Round medal: category colour (or a milestone colour) with an icon; grey with a lock when locked. */
export function BadgeMedal({ badge, earned, size = 64 }: { badge: Badge; earned: boolean; size?: number }) {
  const m = MILESTONE[badge.id];
  const bg = badge.category ? `var(--cat-${badge.category})` : m?.bg;
  const icon = Math.round(size * 0.42);
  return (
    <span
      aria-hidden="true"
      className={`badge-medal relative inline-flex shrink-0 items-center justify-center rounded-full border-2 ${
        earned ? "border-[var(--cat-ink)] text-[var(--cat-ink)] shadow-block" : "border-dashed border-border text-muted"
      }`}
      style={{ width: size, height: size, background: earned ? bg : "var(--bg)" }}
    >
      {earned && <span className="absolute inset-1.5 rounded-full border border-dashed border-[var(--cat-ink)] opacity-30" />}
      {!earned ? (
        <Lock size={Math.round(size * 0.34)} />
      ) : badge.category ? (
        <CategoryIcon category={badge.category} size={icon} />
      ) : m ? (
        <m.Icon size={icon} strokeWidth={2.2} />
      ) : null}
    </span>
  );
}

export function BadgeGrid({ badges, earned }: { badges: Badge[]; earned: Set<string> }) {
  return (
    <section aria-labelledby="badges-title" className="flex flex-col gap-3">
      <div className="flex items-baseline justify-between">
        <h2 id="badges-title" className="font-heading text-h2 font-semibold">
          Rozetler
        </h2>
        <span className="text-small font-semibold text-muted">
          {badges.filter((b) => earned.has(b.id)).length}/{badges.length}
        </span>
      </div>
      <ul className="grid grid-cols-3 gap-3">
        {badges.map((b) => {
          const ok = earned.has(b.id);
          return (
            <li
              key={b.id}
              data-testid={`badge-${b.id}`}
              data-earned={ok}
              className="flex flex-col items-center gap-1.5 rounded-card border border-border bg-surface px-2 py-3 text-center"
            >
              <BadgeMedal badge={b} earned={ok} />
              <span className={`text-micro font-semibold leading-tight ${ok ? "" : "text-muted"}`}>{b.title}</span>
              {!ok && <span className="text-[11px] leading-tight text-muted">{b.hint}</span>}
              <span className="sr-only">{ok ? "Kazanıldı" : "Kilitli"}</span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
