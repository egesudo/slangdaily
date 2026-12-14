"use client";

import { useEffect, useRef, useState } from "react";
import { Celebration } from "@/components/learn/Celebration";
import { useShowMascot } from "@/components/mascot/hooks";
import { getAllExpressions, getExpressions } from "@/content";
import { shouldCelebrate } from "@/lib/celebrate";
import { computeStats } from "@/lib/stats";
import { useTodayAssignment } from "@/lib/useToday";
import { useAssignments, useEvents, useStatusMap } from "@/store/hooks";
import { useUserStore } from "@/store/provider";

/**
 * Lives in the layout so finishing the day anywhere (Today, a detail page, Vocab,
 * Practice) celebrates. It watches the learned count for the whole app session, so a
 * day that is already complete when the app opens never celebrates.
 */
export function DailyGoalCelebration() {
  const store = useUserStore();
  const assignment = useTodayAssignment();
  const statusMap = useStatusMap();
  const assignments = useAssignments();
  const events = useEvents();
  const [streak, setStreak] = useState<number | null>(null);
  const showMascot = useShowMascot();

  const today = assignment?.date;
  const items = assignment ? getExpressions(assignment.ids) : [];
  const total = items.length;
  const learned = statusMap ? items.filter((e) => statusMap.get(e.id) === "learned").length : null;

  // Latest live data for the async callback below, without re-running it on every refresh.
  const latest = useRef({ statusMap, assignments, events });
  useEffect(() => {
    latest.current = { statusMap, assignments, events };
  });

  const prev = useRef<{ date: string; learned: number } | null>(null);
  useEffect(() => {
    if (learned === null || !today) return;
    const before = prev.current && prev.current.date === today ? prev.current.learned : null;
    prev.current = { date: today, learned };
    if (before === null || before === learned) return;
    void store.getSetting<string>("celebratedDate").then((done) => {
      if (!shouldCelebrate(before, learned, total, done, today)) return;
      void store.setSetting("celebratedDate", today);
      const { statusMap: s, assignments: a, events: ev } = latest.current;
      const days =
        s && a && ev
          ? computeStats({
              contentIds: new Set(getAllExpressions().map((e) => e.id)),
              statusMap: s,
              assignments: a,
              events: ev,
              today,
            }).streak
          : 0;
      setStreak(Math.max(days, 1));
    });
  }, [learned, today, total, store]);

  if (streak === null) return null;
  return <Celebration streak={streak} mascot={showMascot === true} onClose={() => setStreak(null)} />;
}
