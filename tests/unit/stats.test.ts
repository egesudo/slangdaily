import { describe, it, expect } from "vitest";
import { computeStats, computeStreak, streakStatus } from "@/lib/stats";
import type { DailyAssignment, StatusState, UserEvent } from "@/store/db";

const today = "2026-12-13";
const ev = (type: UserEvent["type"], date: string, expressionId?: string): UserEvent => ({
  type,
  date,
  expressionId,
  at: 0,
});
const contentIds = new Set(["a", "b", "c", "d"]);
const base = { contentIds, statusMap: new Map<string, StatusState>(), assignments: [] as DailyAssignment[], today };

describe("computeStreak", () => {
  it("active today and yesterday -> 2", () => {
    expect(computeStreak(new Set(["2026-12-13", "2026-12-12"]), today)).toBe(2);
  });
  it("active only yesterday -> 1", () => {
    expect(computeStreak(new Set(["2026-12-12"]), today)).toBe(1);
  });
  it("active only 2 days ago -> 0", () => {
    expect(computeStreak(new Set(["2026-12-11"]), today)).toBe(0);
  });
  it("a gap ends the streak", () => {
    expect(computeStreak(new Set(["2026-12-13", "2026-12-11", "2026-12-10"]), today)).toBe(1);
  });
  it("empty -> 0", () => {
    expect(computeStreak(new Set(), today)).toBe(0);
  });
});

describe("computeStats", () => {
  it("week has 7 entries ending today", () => {
    const s = computeStats({ ...base, events: [] });
    expect(s.week).toHaveLength(7);
    expect(s.week[0].date).toBe("2026-12-07");
    expect(s.week[6].date).toBe(today);
  });

  it("learning the same id twice in a day counts once", () => {
    const s = computeStats({
      ...base,
      events: [ev("learned", today, "a"), ev("unlearned", today, "a"), ev("learned", today, "a")],
    });
    expect(s.week[6].learned).toBe(1);
    expect(s.thisWeekLearned).toBe(1);
  });

  it("practice messages per day, sessions and messages totals", () => {
    const s = computeStats({
      ...base,
      events: [
        ev("practice_message", today),
        ev("practice_message", today),
        ev("practice_message", "2026-12-01"),
        ev("practice_session", today),
      ],
    });
    expect(s.week[6].practice).toBe(2);
    expect(s.practiceMessages).toBe(3);
    expect(s.practiceSessions).toBe(1);
  });

  it("this week vs last week", () => {
    const s = computeStats({
      ...base,
      events: [
        ev("learned", "2026-12-07", "a"),
        ev("learned", "2026-12-13", "b"),
        ev("learned", "2026-12-06", "c"),
        ev("learned", "2026-11-30", "d"),
        ev("learned", "2026-11-29", "d"), // older than both windows
      ],
    });
    expect(s.thisWeekLearned).toBe(2);
    expect(s.lastWeekLearned).toBe(2);
  });

  it("streak counts learned and practice_message days, not other events", () => {
    const s = computeStats({
      ...base,
      events: [ev("learned", today, "a"), ev("practice_message", "2026-12-12"), ev("practice_session", "2026-12-11")],
    });
    expect(s.streak).toBe(2);
  });

  it("totals come from lists derived with content filtering", () => {
    const s = computeStats({
      ...base,
      statusMap: new Map<string, StatusState>([
        ["a", "learned"],
        ["ghost", "learned"],
        ["b", "not_learned"],
      ]),
      assignments: [{ date: "2026-12-12", expressionIds: ["c"], createdAt: 0 }],
      events: [],
    });
    expect(s.learnedTotal).toBe(1);
    expect(s.notLearnedTotal).toBe(2);
  });
});

describe("streakStatus", () => {
  it("is at risk when active yesterday but not yet today", () => {
    const events = [ev("learned", "2026-03-09", "a"), ev("learned", "2026-03-08", "b")];
    expect(streakStatus(events, "2026-03-10")).toEqual({ streak: 2, atRisk: true });
  });
  it("is safe once today is active", () => {
    const events = [ev("learned", "2026-03-09", "a"), ev("practice_message", "2026-03-10")];
    expect(streakStatus(events, "2026-03-10")).toEqual({ streak: 2, atRisk: false });
  });
  it("counts a finished quiz as activity", () => {
    const events: UserEvent[] = [{ type: "quiz_completed", at: 1, date: "2026-03-10", score: 3, total: 5 }];
    expect(streakStatus(events, "2026-03-10")).toEqual({ streak: 1, atRisk: false });
  });
  it("is not at risk with no streak", () => {
    expect(streakStatus([ev("practice_session", "2026-03-09")], "2026-03-10")).toEqual({ streak: 0, atRisk: false });
  });
});
