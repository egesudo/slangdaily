"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Celebration } from "@/components/learn/Celebration";
import { DailyCarousel } from "@/components/learn/DailyCarousel";
import { IconButton } from "@/components/ui/IconButton";
import { getAllExpressions, getExpressions } from "@/content";
import { shouldCelebrate } from "@/lib/celebrate";
import { computeStats } from "@/lib/stats";
import { useTodayAssignment } from "@/lib/useToday";
import { useAssignments, useEvents, useStatusMap } from "@/store/hooks";
import { useUserStore } from "@/store/provider";

export default function TodayPage() {
  const assignment = useTodayAssignment();
  const statusMap = useStatusMap();
  const store = useUserStore();
  const assignments = useAssignments();
  const events = useEvents();
  const today = assignment?.date;
  const [pos, setPos] = useState({ date: "", index: 0 });
  const [celebrate, setCelebrate] = useState<{ streak: number } | null>(null);

  const items = assignment ? getExpressions(assignment.ids) : [];
  const total = items.length;
  const learnedToday = statusMap ? items.filter((e) => statusMap.get(e.id) === "learned").length : null;

  // Learned count seen on the previous render of this day; null until first load, so a
  // day that is already complete on arrival never celebrates.
  const prev = useRef<{ date: string; learned: number } | null>(null);
  useEffect(() => {
    if (learnedToday === null || !today) return;
    const before = prev.current && prev.current.date === today ? prev.current.learned : null;
    prev.current = { date: today, learned: learnedToday };
    if (before === null || before === learnedToday) return;
    void store.getSetting<string>("celebratedDate").then((done) => {
      if (!shouldCelebrate(before, learnedToday, total, done, today)) return;
      void store.setSetting("celebratedDate", today);
      const streak =
        statusMap && assignments && events
          ? computeStats({
              contentIds: new Set(getAllExpressions().map((e) => e.id)),
              statusMap,
              assignments,
              events,
              today,
            }).streak
          : 0;
      setCelebrate({ streak: Math.max(streak, 1) });
    });
    // Only react to the learned count changing, not to unrelated live-query refreshes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [learnedToday, today]);

  if (!assignment || !statusMap) return <div aria-busy="true" />;

  if (total === 0) {
    return (
      <section data-testid="today-empty" className="flex flex-col items-start gap-4 py-8">
        <p className="font-heading text-h2 font-semibold">
          Tebrikler, kütüphanedeki her şeyi öğrendin!
        </p>
        <Link href="/explore" className="font-semibold text-accent-text underline">
          Keşfet&apos;e git
        </Link>
      </section>
    );
  }

  const index = Math.min(pos.date === assignment.date ? pos.index : 0, total - 1);
  const go = (i: number) => setPos({ date: assignment.date, index: i });

  return (
    <section className="flex flex-col gap-4">
      <p data-testid="today-eyebrow" className="text-micro font-semibold uppercase tracking-[0.04em] text-muted">
        BUGÜN · {learnedToday}/{total} öğrenildi
      </p>
      <DailyCarousel items={items} index={index} onIndexChange={go} />
      <div className="flex items-center justify-between">
        <IconButton
          aria-label="Önceki ifade"
          data-testid="prev-card"
          disabled={index === 0}
          onClick={() => go(index - 1)}
          className="disabled:opacity-30"
        >
          <ChevronLeft size={24} aria-hidden="true" />
        </IconButton>
        <div className="flex gap-2" aria-hidden="true">
          {items.map((e, i) => (
            <span
              key={e.id}
              data-testid={`dot-${i}`}
              data-active={i === index}
              className={`size-2.5 rounded-full border border-ink ${i === index ? "bg-ink" : "bg-transparent"}`}
            />
          ))}
        </div>
        <IconButton
          aria-label="Sonraki ifade"
          data-testid="next-card"
          disabled={index === total - 1}
          onClick={() => go(index + 1)}
          className="disabled:opacity-30"
        >
          <ChevronRight size={24} aria-hidden="true" />
        </IconButton>
      </div>
      <Link
        href="/today/history"
        className="inline-flex min-h-11 items-center font-semibold text-accent-text underline"
      >
        Önceki günler
      </Link>
      {celebrate && <Celebration streak={celebrate.streak} onClose={() => setCelebrate(null)} />}
    </section>
  );
}
