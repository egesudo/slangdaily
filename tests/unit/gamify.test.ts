import { describe, expect, it } from "vitest";
import { CATEGORIES, getAllExpressions } from "@/content";
import { BADGES, computeXp, earnedBadges, levelFor } from "@/lib/gamify";
import { QUEST_POOL, pickQuests, questProgress, type DayActivity } from "@/lib/quests";
import type { DailyAssignment, FavoriteRecord, UserEvent } from "@/store/db";

const ev = (type: UserEvent["type"], date: string, extra: Partial<UserEvent> = {}): UserEvent => ({
  type,
  at: Date.parse(`${date}T12:00:00`),
  date,
  ...extra,
});
const learned = (id: string, date = "2026-03-10") => ev("learned", date, { expressionId: id });
const none = { assignments: [] as DailyAssignment[], favorites: [] as FavoriteRecord[], hasPractice: true };

describe("computeXp", () => {
  it("gives 10 XP per expression learned for the first time only", () => {
    const events = [learned("a"), ev("unlearned", "2026-03-10", { expressionId: "a" }), learned("a"), learned("b")];
    expect(computeXp({ events, ...none }).learned).toBe(20);
  });

  it("gives 5 per correct quiz answer and +10 for a perfect quiz", () => {
    const events = [
      ev("quiz_completed", "2026-03-10", { score: 3, total: 5 }),
      ev("quiz_completed", "2026-03-10", { score: 5, total: 5 }),
    ];
    expect(computeXp({ events, ...none }).quiz).toBe(15 + 25 + 10);
  });

  it("caps practice at 10 messages per day", () => {
    const events = [
      ...Array.from({ length: 14 }, () => ev("practice_message", "2026-03-10")),
      ev("practice_message", "2026-03-11"),
    ];
    expect(computeXp({ events, ...none }).practice).toBe(30 + 3);
  });

  it("adds 20 for each day whose three quests are all done", () => {
    const date = "2026-03-10";
    const quests = pickQuests(date, false);
    // Build a day that satisfies anything in the pool.
    const ids = getAllExpressions().slice(0, 5).map((e) => e.id);
    const events = [
      ...ids.map((id) => learned(id, date)),
      ev("quiz_completed", date, { score: 5, total: 5 }),
      ev("quiz_completed", date, { score: 5, total: 5 }),
    ];
    const assignments = [{ date, expressionIds: ids, createdAt: 0 }];
    const favorites = [{ expressionId: ids[0], addedAt: Date.parse(`${date}T09:00:00`) }];
    const xp = computeXp({ events, assignments, favorites, hasPractice: false });
    expect(quests).toHaveLength(3);
    expect(xp.quests).toBe(20);
    expect(xp.total).toBe(xp.learned + xp.quiz + xp.practice + xp.quests);
  });
});

describe("levelFor", () => {
  it.each([
    [0, 1, 0, 50],
    [49, 1, 49, 50],
    [50, 2, 0, 75],
    [124, 2, 74, 75],
    [125, 3, 0, 100],
  ])("%i XP → level %i (%i/%i)", (xp, level, into, need) => {
    expect(levelFor(xp)).toMatchObject({ level, into, need });
  });
  it("names levels and keeps the last title beyond the list", () => {
    expect(levelFor(0).title).toBe("Newbie");
    expect(levelFor(50).title).toBe("Vibe Checker");
    expect(levelFor(1_000_000).title).toBe("Slang GOAT");
  });
});

describe("badges", () => {
  it("has 12 learning badges: 4 milestones and one per category", () => {
    expect(BADGES).toHaveLength(12);
    for (const c of CATEGORIES) expect(BADGES.some((b) => b.category === c)).toBe(true);
  });
  it("earns milestones and category badges from expressions ever learned", () => {
    const all = getAllExpressions();
    const genz = all.filter((e) => e.category === "genz");
    const events = [...genz.map((e) => learned(e.id)), ev("unlearned", "2026-03-11", { expressionId: genz[0].id })];
    const got = earnedBadges(events).map((b) => b.id);
    expect(got).toContain("first");
    expect(got).toContain("cat-genz");
    expect(got).not.toContain("ten");
    expect(earnedBadges(all.map((e) => learned(e.id))).map((b) => b.id)).toHaveLength(12);
  });
});

describe("quests", () => {
  it("picks one quest per group, stable for a date", () => {
    const a = pickQuests("2026-03-10", true);
    expect(a.map((q) => q.group)).toEqual(["learn", "quiz", "other"]);
    expect(pickQuests("2026-03-10", true)).toEqual(a);
    const days = new Set(
      ["2026-03-10", "2026-03-11", "2026-03-12", "2026-03-13", "2026-03-14"].map((d) =>
        pickQuests(d, true).map((q) => q.id).join(),
      ),
    );
    expect(days.size).toBeGreaterThan(1);
  });
  it("never offers the practice quest without an invite code", () => {
    for (let d = 1; d <= 28; d++) {
      const date = `2026-02-${String(d).padStart(2, "0")}`;
      expect(pickQuests(date, false).some((q) => q.practice)).toBe(false);
    }
    expect(QUEST_POOL.some((q) => q.practice)).toBe(true);
  });
  it("measures progress from the day's activity", () => {
    const day: DayActivity = {
      learnedIds: new Set(["a", "b"]),
      assignmentIds: ["a", "b", "c"],
      learnedByThen: new Set(["a", "b"]),
      quizScores: [{ score: 4, total: 5 }],
      practiceMessages: 1,
      favoritesAdded: 0,
    };
    const byId = Object.fromEntries(QUEST_POOL.map((q) => [q.id, q]));
    expect(questProgress(byId["learn-3"], day)).toBe(2);
    expect(questProgress(byId["finish-daily"], day)).toBe(2);
    expect(questProgress(byId["quiz-1"], day)).toBe(1);
    expect(questProgress(byId["quiz-4"], day)).toBe(1);
    expect(questProgress(byId["quiz-perfect"], day)).toBe(0);
    expect(questProgress(byId["practice-2"], day)).toBe(1);
  });
});
