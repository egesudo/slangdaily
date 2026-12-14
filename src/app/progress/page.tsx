"use client";

import { useShowMascot } from "@/components/mascot/hooks";
import { BadgeGrid } from "@/components/gamify/Badges";
import { useGamify } from "@/components/gamify/hooks";
import { LevelCard } from "@/components/gamify/LevelCard";
import { MascotBubble } from "@/components/mascot/MascotBubble";
import { StatTile } from "@/components/progress/StatTile";
import { WeekBars } from "@/components/progress/WeekBars";
import { getAllExpressions } from "@/content";
import { BADGES } from "@/lib/gamify";
import { computeStats, streakStatus } from "@/lib/stats";
import { useToday } from "@/lib/useToday";
import { useAssignments, useEvents, useStatusMap } from "@/store/hooks";

export default function ProgressPage() {
  const today = useToday();
  const statusMap = useStatusMap();
  const assignments = useAssignments();
  const events = useEvents();
  const showMascot = useShowMascot();
  const gamify = useGamify();
  if (!statusMap || !assignments || !events) return <div aria-busy="true" />;

  const stats = computeStats({
    contentIds: new Set(getAllExpressions().map((e) => e.id)),
    statusMap,
    assignments,
    events,
    today,
  });

  return (
    <section className="flex flex-col gap-6">
      <h1 className="font-heading text-h1 font-bold">İlerleme</h1>
      {showMascot && (
        <MascotBubble
          size={72}
          state={{
            context: "progress",
            done: 0,
            total: 0,
            streak: stats.streak,
            streakAtRisk: streakStatus(events, today).atRisk,
          }}
        />
      )}
      {gamify && (
        <LevelCard
          level={gamify.level.level}
          title={gamify.level.title}
          into={gamify.level.into}
          need={gamify.level.need}
          total={gamify.xp.total}
        />
      )}
      <div className="grid grid-cols-2 gap-3">
        <StatTile label="Öğrenilen" value={stats.learnedTotal} testId="stat-learned" />
        <StatTile label="Öğrenilmeyen" value={stats.notLearnedTotal} testId="stat-not-learned" />
        <StatTile label="Seri (gün)" value={stats.streak} testId="stat-streak" />
        <StatTile label="Pratik mesajı" value={stats.practiceMessages} testId="stat-practice" />
      </div>
      <div className="flex flex-col gap-3 rounded-card border border-border bg-surface p-4">
        <h2 className="font-heading text-h2 font-semibold">Son 7 gün</h2>
        <WeekBars week={stats.week} />
        <p className="text-small text-muted">
          Bu hafta {stats.thisWeekLearned} · geçen hafta {stats.lastWeekLearned}
        </p>
      </div>
      {gamify && <BadgeGrid badges={BADGES} earned={new Set(gamify.badges.map((b) => b.id))} />}
    </section>
  );
}
