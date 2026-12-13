import { CATEGORIES, type Expression } from "@/content/schema";
import type { DailyAssignment, StatusState } from "@/store/db";

export const DAILY_COUNT = 5;

const STATUS_RANK: Record<Expression["status"], number> = {
  current: 0,
  declining: 1,
  dated: 2,
};

function hashString(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(seed: number): () => number {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle<T>(items: T[], rand: () => number): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export interface PickDailyInput {
  content: Expression[];
  statusMap: Map<string, StatusState>;
  assignments: DailyAssignment[];
  date: string;
  count?: number;
}

/**
 * Deterministic pick of today's expressions. Prefers never-assigned,
 * not-learned items (current before declining before dated), spread across
 * categories; tops up with not-learned items from past days, oldest first.
 */
export function pickDaily({
  content,
  statusMap,
  assignments,
  date,
  count = DAILY_COUNT,
}: PickDailyInput): string[] {
  const rand = mulberry32(hashString(date));
  const assigned = new Set(assignments.flatMap((a) => a.expressionIds));
  const fresh = content.filter(
    (e) => !assigned.has(e.id) && statusMap.get(e.id) !== "learned",
  );

  // Per-category queues: status tier first, shuffled within a tier.
  const queues = new Map<string, Expression[]>();
  for (const cat of CATEGORIES) {
    const inCat = fresh.filter((e) => e.category === cat);
    const ordered = [0, 1, 2].flatMap((rank) =>
      shuffle(
        inCat.filter((e) => STATUS_RANK[e.status] === rank),
        rand,
      ),
    );
    if (ordered.length) queues.set(cat, ordered);
  }

  // Rotate the category order by date so the same categories don't always win.
  const start = Math.floor(rand() * CATEGORIES.length);
  const rotated = [...CATEGORIES.slice(start), ...CATEGORIES.slice(0, start)];

  const picked: string[] = [];
  let lastDifficulty: number | undefined;
  while (picked.length < count && [...queues.values()].some((q) => q.length)) {
    for (const cat of rotated) {
      if (picked.length >= count) break;
      const queue = queues.get(cat);
      if (!queue?.length) continue;
      // Alternate difficulty within the head's status tier when possible.
      const tier = STATUS_RANK[queue[0].status];
      let idx = queue.findIndex(
        (e) =>
          STATUS_RANK[e.status] === tier &&
          e.difficulty !== undefined &&
          e.difficulty !== lastDifficulty,
      );
      if (idx < 0) idx = 0;
      const [e] = queue.splice(idx, 1);
      picked.push(e.id);
      if (e.difficulty !== undefined) lastDifficulty = e.difficulty;
    }
  }

  if (picked.length < count) {
    const known = new Set(content.map((e) => e.id));
    const taken = new Set(picked);
    const oldestFirst = [...assignments].sort((a, b) => a.date.localeCompare(b.date));
    for (const a of oldestFirst) {
      for (const id of a.expressionIds) {
        if (picked.length >= count) break;
        if (!known.has(id) || taken.has(id) || statusMap.get(id) === "learned") continue;
        taken.add(id);
        picked.push(id);
      }
    }
  }

  return picked;
}
