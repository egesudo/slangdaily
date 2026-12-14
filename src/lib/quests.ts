export type QuestGroup = "learn" | "quiz" | "other";

/** What happened on one day, as the quests see it. */
export interface DayActivity {
  /** Expressions with a learned event that day. */
  learnedIds: Set<string>;
  /** That day's daily assignment. */
  assignmentIds: string[];
  /** Expressions learned on or before that day. */
  learnedByThen: Set<string>;
  quizScores: { score: number; total: number }[];
  practiceMessages: number;
  favoritesAdded: number;
}

export interface Quest {
  id: string;
  group: QuestGroup;
  title: string;
  target: number;
  /** Needs an invite code (AI practice). */
  practice?: boolean;
  measure: (d: DayActivity) => number;
}

export const QUEST_POOL: Quest[] = [
  { id: "learn-3", group: "learn", title: "3 ifade öğren", target: 3, measure: (d) => d.learnedIds.size },
  {
    id: "finish-daily",
    group: "learn",
    title: "Günün 5 ifadesini bitir",
    target: 5,
    measure: (d) => d.assignmentIds.filter((id) => d.learnedByThen.has(id)).length,
  },
  { id: "quiz-1", group: "quiz", title: "Bir Hızlı Test çöz", target: 1, measure: (d) => d.quizScores.length },
  {
    id: "quiz-4",
    group: "quiz",
    title: "Testte 4/5 ya da üstü yap",
    target: 1,
    measure: (d) => d.quizScores.filter((q) => q.score >= q.total - 1).length,
  },
  {
    id: "quiz-perfect",
    group: "quiz",
    title: "Kusursuz test: 5/5",
    target: 1,
    measure: (d) => d.quizScores.filter((q) => q.score === q.total).length,
  },
  { id: "quiz-2", group: "quiz", title: "2 Hızlı Test çöz", target: 2, measure: (d) => d.quizScores.length },
  { id: "favorite-1", group: "other", title: "1 ifadeyi favorilere ekle", target: 1, measure: (d) => d.favoritesAdded },
  {
    id: "practice-2",
    group: "other",
    title: "2 pratik mesajı gönder",
    target: 2,
    practice: true,
    measure: (d) => d.practiceMessages,
  },
];

function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

const GROUPS: QuestGroup[] = ["learn", "quiz", "other"];

/** The day's 3 quests: one per group, chosen by the date. */
export function pickQuests(date: string, hasPractice: boolean): Quest[] {
  return GROUPS.map((g, i) => {
    const pool = QUEST_POOL.filter((q) => q.group === g && (hasPractice || !q.practice));
    return pool[hash(`${date}:${i}`) % pool.length];
  });
}

export function questProgress(q: Quest, d: DayActivity): number {
  return Math.min(q.target, q.measure(d));
}
