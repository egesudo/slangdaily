import { addDays, lastNDays } from "@/lib/dates";
import { deriveVocabLists } from "@/lib/vocab";
import type { DailyAssignment, StatusState, UserEvent } from "@/store/db";

export interface Stats {
  learnedTotal: number;
  notLearnedTotal: number;
  streak: number;
  week: { date: string; learned: number; practice: number }[];
  thisWeekLearned: number;
  lastWeekLearned: number;
  practiceSessions: number;
  practiceMessages: number;
}

/** Consecutive active days ending today, or yesterday if today is not active yet. */
export function computeStreak(activeDates: Set<string>, today: string): number {
  let day = activeDates.has(today) ? today : addDays(today, -1);
  let streak = 0;
  while (activeDates.has(day)) {
    streak++;
    day = addDays(day, -1);
  }
  return streak;
}

/** Days with learning or practice activity. */
export function activeDatesOf(events: UserEvent[]): Set<string> {
  const days = new Set<string>();
  for (const e of events) if (e.type === "learned" || e.type === "practice_message") days.add(e.date);
  return days;
}

/** Current streak, and whether it ends tonight because today has no activity yet. */
export function streakStatus(events: UserEvent[], today: string): { streak: number; atRisk: boolean } {
  const days = activeDatesOf(events);
  const streak = computeStreak(days, today);
  return { streak, atRisk: streak > 0 && !days.has(today) };
}

export interface StatsInput {
  contentIds: Set<string>;
  statusMap: Map<string, StatusState>;
  assignments: DailyAssignment[];
  events: UserEvent[];
  today: string;
}

export function computeStats({
  contentIds,
  statusMap,
  assignments,
  events,
  today,
}: StatsInput): Stats {
  const { learned, notLearned } = deriveVocabLists({ contentIds, statusMap, assignments, today });

  const learnedIdsByDate = new Map<string, Set<string>>();
  const practiceByDate = new Map<string, number>();
  const activeDates = new Set<string>();
  let practiceSessions = 0;
  let practiceMessages = 0;
  for (const e of events) {
    if (e.type === "learned") {
      activeDates.add(e.date);
      const ids = learnedIdsByDate.get(e.date) ?? new Set<string>();
      ids.add(e.expressionId ?? "");
      learnedIdsByDate.set(e.date, ids);
    } else if (e.type === "practice_message") {
      activeDates.add(e.date);
      practiceMessages++;
      practiceByDate.set(e.date, (practiceByDate.get(e.date) ?? 0) + 1);
    } else if (e.type === "practice_session") {
      practiceSessions++;
    }
  }

  const learnedOn = (date: string) => learnedIdsByDate.get(date)?.size ?? 0;
  const week = lastNDays(today, 7).map((date) => ({
    date,
    learned: learnedOn(date),
    practice: practiceByDate.get(date) ?? 0,
  }));
  const thisWeekLearned = week.map((d) => d.learned).reduce((a, b) => a + b, 0);
  const lastWeekLearned = lastNDays(addDays(today, -7), 7)
    .map(learnedOn)
    .reduce((a, b) => a + b, 0);

  return {
    learnedTotal: learned.length,
    notLearnedTotal: notLearned.length,
    streak: computeStreak(activeDates, today),
    week,
    thisWeekLearned,
    lastWeekLearned,
    practiceSessions,
    practiceMessages,
  };
}
