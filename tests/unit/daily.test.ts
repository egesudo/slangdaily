import { describe, it, expect } from "vitest";
import { pickDaily, DAILY_COUNT } from "@/lib/daily";
import { getAllExpressions, getExpression } from "@/content";
import type { Expression } from "@/content";
import type { DailyAssignment, StatusState } from "@/store/db";

const content = getAllExpressions();
const empty = new Map<string, StatusState>();
const assignment = (date: string, ids: string[]): DailyAssignment => ({
  date,
  expressionIds: ids,
  createdAt: 0,
});
const pick = (over: Partial<Parameters<typeof pickDaily>[0]> = {}) =>
  pickDaily({ content, statusMap: empty, assignments: [], date: "2026-12-13", ...over });

describe("pickDaily", () => {
  it("returns 5 unique ids from 5 different categories", () => {
    const ids = pick();
    expect(DAILY_COUNT).toBe(5);
    expect(new Set(ids).size).toBe(5);
    const cats = ids.map((id) => getExpression(id)!.category);
    expect(new Set(cats).size).toBe(5);
  });

  it("is stable for the same input and differs across dates", () => {
    expect(pick()).toEqual(pick());
    const outputs = new Set(
      ["2026-12-13", "2026-12-14", "2026-12-15", "2026-12-16"].map((d) =>
        pick({ date: d }).join(","),
      ),
    );
    expect(outputs.size).toBeGreaterThan(1);
  });

  it("excludes ids from earlier assignments and learned ids", () => {
    const first = pick({ date: "2026-12-12" });
    const learned = pick({ date: "2026-12-11" }).filter((id) => !first.includes(id));
    const status = new Map<string, StatusState>(learned.map((id) => [id, "learned"]));
    const next = pick({ assignments: [assignment("2026-12-12", first)], statusMap: status });
    for (const id of next) {
      expect(first).not.toContain(id);
      expect(learned).not.toContain(id);
    }
    expect(next).toHaveLength(5);
  });

  it("prefers current over declining over dated", () => {
    const mk = (id: string, status: Expression["status"]): Expression => ({
      ...content[0],
      id,
      category: "everyday",
      status,
    });
    const items = [mk("d", "dated"), mk("c", "declining"), mk("a", "current")];
    const ids = pickDaily({ content: items, statusMap: empty, assignments: [], date: "x", count: 3 });
    expect(ids).toEqual(["a", "c", "d"]);
  });

  it("fills with oldest not-learned past items when fresh runs short", () => {
    const fresh = content.slice(0, 2).map((e) => e.id);
    const past = content.slice(2, 8).map((e) => e.id); // 6 ids over two days
    const old = past.slice(0, 3);
    const newer = past.slice(3);
    const status = new Map<string, StatusState>([[old[0], "learned"]]);
    const restricted = content.filter((e) => fresh.includes(e.id) || past.includes(e.id));
    const result = pickDaily({
      content: restricted,
      statusMap: status,
      assignments: [assignment("2026-12-12", newer), assignment("2026-12-10", old)],
      date: "2026-12-13",
    });
    expect(result.slice(0, 2).sort()).toEqual([...fresh].sort());
    expect(result.slice(2)).toEqual([old[1], old[2], newer[0]]);
  });

  it("returns [] when everything is learned", () => {
    const status = new Map<string, StatusState>(content.map((e) => [e.id, "learned"]));
    expect(pick({ statusMap: status })).toEqual([]);
  });

  it("returns what exists without duplicates when only 3 candidates", () => {
    const three = content.slice(0, 3);
    const result = pick({ content: three });
    expect([...result].sort()).toEqual(three.map((e) => e.id).sort());
    expect(new Set(result).size).toBe(3);
  });

  it("ignores past ids that are no longer in the content", () => {
    const one = content.slice(0, 1);
    const result = pick({ content: one, assignments: [assignment("2026-12-01", ["ghost"])] });
    expect(result).toEqual([one[0].id]);
  });
});
