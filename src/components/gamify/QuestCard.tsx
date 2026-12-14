"use client";

import { Check } from "lucide-react";
import { XP } from "@/lib/gamify";
import type { Quest } from "@/lib/quests";

export function QuestCard({ quests }: { quests: { quest: Quest; progress: number; done: boolean }[] }) {
  const done = quests.filter((q) => q.done).length;
  const all = done === quests.length;
  return (
    <section
      data-testid="quests"
      aria-labelledby="quests-title"
      className="flex flex-col gap-3 rounded-card border-2 border-ink bg-surface p-4 shadow-block"
    >
      <div className="flex items-baseline justify-between">
        <h2 id="quests-title" className="font-heading text-h2 font-bold">
          Günün görevleri
        </h2>
        <span className="text-small font-semibold text-muted">
          {done}/{quests.length}
        </span>
      </div>
      <ul className="flex flex-col gap-2.5">
        {quests.map(({ quest, progress, done: ok }) => (
          <li key={quest.id} data-testid={`quest-${quest.id}`} data-done={ok} className="flex items-center gap-3">
            <span
              aria-hidden="true"
              className={`flex size-6 shrink-0 items-center justify-center rounded-full border-2 ${
                ok ? "anim-check-pop border-ink bg-accent text-on-accent" : "border-border"
              }`}
            >
              {ok && <Check size={14} strokeWidth={3} />}
            </span>
            <span className="flex min-w-0 flex-1 flex-col gap-1">
              <span className={`text-small font-semibold ${ok ? "text-muted line-through" : ""}`}>{quest.title}</span>
              <span className="h-1.5 overflow-hidden rounded-full bg-border">
                <span
                  className="quest-bar block h-full rounded-full bg-[var(--ring-progress)]"
                  style={{ width: `${(progress / quest.target) * 100}%` }}
                />
              </span>
            </span>
            <span className="w-9 text-right text-micro font-semibold text-muted">
              {progress}/{quest.target}
              <span className="sr-only">{ok ? ", tamamlandı" : ""}</span>
            </span>
          </li>
        ))}
      </ul>
      <p
        className={`rounded-button px-3 py-2 text-center text-small font-semibold ${
          all ? "bg-accent text-on-accent" : "bg-bg text-muted"
        }`}
      >
        {all ? `Hepsi tamam! +${XP.quests} XP kazandın` : `Hepsini bitir: +${XP.quests} XP`}
      </p>
    </section>
  );
}
