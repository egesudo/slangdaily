import { CATEGORIES, CATEGORY_LABELS_TR, getAllExpressions, type Category } from "@/content";
import { localDateKey } from "@/lib/dates";
import { pickQuests, questProgress, type DayActivity } from "@/lib/quests";
import type { DailyAssignment, FavoriteRecord, UserEvent } from "@/store/db";

export const XP = { learned: 10, quizCorrect: 5, quizPerfect: 10, practice: 3, practiceDailyCap: 10, quests: 20 };

interface Records {
  events: UserEvent[];
  assignments: DailyAssignment[];
  favorites: FavoriteRecord[];
  hasPractice: boolean;
}

/** First day each expression was learned (re-learning never counts twice). */
export function firstLearned(events: UserEvent[]): Map<string, string> {
  const first = new Map<string, string>();
  for (const e of [...events].sort((a, b) => a.at - b.at)) {
    if (e.type === "learned" && e.expressionId && !first.has(e.expressionId)) first.set(e.expressionId, e.date);
  }
  return first;
}

/** Everything the quests need to know about `date`. */
export function dayActivity({ events, assignments, favorites }: Omit<Records, "hasPractice">, date: string): DayActivity {
  const first = firstLearned(events);
  const day = events.filter((e) => e.date === date);
  return {
    learnedIds: new Set(day.filter((e) => e.type === "learned" && e.expressionId).map((e) => e.expressionId!)),
    assignmentIds: assignments.find((a) => a.date === date)?.expressionIds ?? [],
    learnedByThen: new Set([...first].filter(([, d]) => d <= date).map(([id]) => id)),
    quizScores: day
      .filter((e) => e.type === "quiz_completed")
      .map((e) => ({ score: e.score ?? 0, total: e.total ?? 5 })),
    practiceMessages: day.filter((e) => e.type === "practice_message").length,
    favoritesAdded: favorites.filter((f) => localDateKey(new Date(f.addedAt)) === date).length,
  };
}

export function questsDone(records: Records, date: string): boolean {
  const d = dayActivity(records, date);
  return pickQuests(date, records.hasPractice).every((q) => questProgress(q, d) >= q.target);
}

export function computeXp(records: Records) {
  const { events, favorites } = records;
  const learned = firstLearned(events).size * XP.learned;
  let quiz = 0;
  const practiceByDay = new Map<string, number>();
  for (const e of events) {
    if (e.type === "quiz_completed") {
      const score = e.score ?? 0;
      quiz += score * XP.quizCorrect + (score > 0 && score === e.total ? XP.quizPerfect : 0);
    } else if (e.type === "practice_message") {
      practiceByDay.set(e.date, (practiceByDay.get(e.date) ?? 0) + 1);
    }
  }
  let practice = 0;
  for (const n of practiceByDay.values()) practice += Math.min(n, XP.practiceDailyCap) * XP.practice;
  const days = new Set([...events.map((e) => e.date), ...favorites.map((f) => localDateKey(new Date(f.addedAt)))]);
  let quests = 0;
  for (const d of days) if (questsDone(records, d)) quests += XP.quests;
  return { learned, quiz, practice, quests, total: learned + quiz + practice + quests };
}

export const LEVEL_TITLES = [
  "Newbie",
  "Vibe Checker",
  "Slang Rookie",
  "Meme Lord",
  "Rizz Apprentice",
  "No-Cap Scholar",
  "Lowkey Legend",
  "Highkey Fluent",
  "Main Character",
  "Slang GOAT",
];

/** Level n → n+1 costs 50 + 25·(n−1) XP. */
export function levelFor(xp: number) {
  let level = 1;
  let rest = Math.max(0, xp);
  let need = 50;
  while (rest >= need) {
    rest -= need;
    level++;
    need = 50 + 25 * (level - 1);
  }
  return { level, title: LEVEL_TITLES[Math.min(level, LEVEL_TITLES.length) - 1], into: rest, need };
}

export interface Badge {
  id: string;
  title: string;
  hint: string;
  category?: Category;
  test: (learned: Set<string>) => boolean;
}

const all = getAllExpressions();
const count = (n: number) => (l: Set<string>) => l.size >= n;

export const BADGES: Badge[] = [
  { id: "first", title: "İlk Adım", hint: "İlk ifadeni öğren", test: count(1) },
  { id: "ten", title: "Isınıyoruz", hint: "10 ifade öğren", test: count(10) },
  { id: "twentyfive", title: "Slang Avcısı", hint: "25 ifade öğren", test: count(25) },
  {
    id: "all",
    title: "Kütüphane Ustası",
    hint: "Kütüphanedeki her ifadeyi öğren",
    test: (l) => all.every((e) => l.has(e.id)),
  },
  ...CATEGORIES.map(
    (c): Badge => ({
      id: `cat-${c}`,
      title: CATEGORY_LABELS_TR[c],
      hint: `${CATEGORY_LABELS_TR[c]} kategorisini tamamla`,
      category: c,
      test: (l) => all.filter((e) => e.category === c).every((e) => l.has(e.id)),
    }),
  ),
];

/** Badges earned by expressions ever learned. */
export function earnedBadges(events: UserEvent[]): Badge[] {
  const learned = new Set(firstLearned(events).keys());
  return BADGES.filter((b) => b.test(learned));
}
