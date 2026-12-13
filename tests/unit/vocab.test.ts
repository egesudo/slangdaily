import { describe, it, expect } from "vitest";
import { deriveVocabLists } from "@/lib/vocab";
import type { DailyAssignment, StatusState } from "@/store/db";

const asg = (date: string, ids: string[]): DailyAssignment => ({
  date,
  expressionIds: ids,
  createdAt: 0,
});
const contentIds = new Set(["a", "b", "c", "d", "e"]);

describe("deriveVocabLists", () => {
  it("learned = status learned, in content order", () => {
    const statusMap = new Map<string, StatusState>([
      ["d", "learned"],
      ["b", "learned"],
    ]);
    const r = deriveVocabLists({ contentIds, statusMap, assignments: [], today: "2026-12-13" });
    expect(r.learned).toEqual(["b", "d"]);
    expect(r.notLearned).toEqual([]);
  });

  it("notLearned includes past-assigned unmarked ids but not today's", () => {
    const r = deriveVocabLists({
      contentIds,
      statusMap: new Map(),
      assignments: [asg("2026-12-12", ["c", "a"]), asg("2026-12-13", ["e"])],
      today: "2026-12-13",
    });
    expect(r.notLearned).toEqual(["a", "c"]);
  });

  it("explicit not_learned counts, even for today's items", () => {
    const r = deriveVocabLists({
      contentIds,
      statusMap: new Map<string, StatusState>([["e", "not_learned"]]),
      assignments: [asg("2026-12-13", ["e"])],
      today: "2026-12-13",
    });
    expect(r.notLearned).toEqual(["e"]);
  });

  it("a learned past item is not in notLearned", () => {
    const r = deriveVocabLists({
      contentIds,
      statusMap: new Map<string, StatusState>([["a", "learned"]]),
      assignments: [asg("2026-12-12", ["a", "b"])],
      today: "2026-12-13",
    });
    expect(r.learned).toEqual(["a"]);
    expect(r.notLearned).toEqual(["b"]);
  });

  it("ignores orphan ids", () => {
    const r = deriveVocabLists({
      contentIds,
      statusMap: new Map<string, StatusState>([
        ["ghost", "learned"],
        ["ghost2", "not_learned"],
      ]),
      assignments: [asg("2026-12-01", ["ghost3"])],
      today: "2026-12-13",
    });
    expect(r).toEqual({ learned: [], notLearned: [] });
  });
});
