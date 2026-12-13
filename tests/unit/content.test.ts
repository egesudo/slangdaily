import { describe, expect, it } from "vitest";
import { CATEGORIES, ExpressionSchema } from "@/content/schema";
import {
  getAllExpressions,
  getExpression,
  getExpressions,
} from "@/content";

const all = getAllExpressions();

describe("seed content", () => {
  it("every item parses with ExpressionSchema", () => {
    for (const e of all) {
      const r = ExpressionSchema.safeParse(e);
      expect(r.success, `${e.id}: ${r.success ? "" : r.error.message}`).toBe(true);
    }
  });

  it("ids are unique slugs", () => {
    const ids = all.map((e) => e.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(id).toMatch(/^[a-z0-9-]+$/);
  });

  it("relatedIds resolve and never point at the item itself", () => {
    for (const e of all) {
      for (const rid of e.relatedIds) {
        expect(rid, `${e.id} -> ${rid}`).not.toBe(e.id);
        expect(getExpression(rid), `${e.id} -> ${rid}`).toBeDefined();
      }
    }
  });

  it("has at least 4 items per category and 32 in total", () => {
    for (const c of CATEGORIES) {
      expect(all.filter((e) => e.category === c).length).toBeGreaterThanOrEqual(4);
    }
    expect(all.length).toBeGreaterThanOrEqual(32);
  });

  it("every item has a two-speaker example that uses the term", () => {
    for (const e of all) {
      expect(e.examples.length, e.id).toBeGreaterThanOrEqual(1);
      for (const ex of e.examples) {
        expect(ex.lines.length, e.id).toBeGreaterThanOrEqual(2);
        const speakers = ex.lines.map((l) => l.speaker);
        expect(speakers, e.id).toContain("A");
        expect(speakers, e.id).toContain("B");
      }
      const usesTerm = e.examples.some((ex) =>
        ex.lines.some((l) => l.text.toLowerCase().includes(e.term.toLowerCase())),
      );
      expect(usesTerm, `${e.id} example should contain "${e.term}"`).toBe(true);
    }
  });

  it("orders by category order then file order", () => {
    const idx = all.map((e) => CATEGORIES.indexOf(e.category));
    expect([...idx].sort((a, b) => a - b)).toEqual(idx);
  });
});

describe("accessors", () => {
  it("getExpressions skips unknown ids", () => {
    expect(getExpressions(["lowkey", "does-not-exist"])).toHaveLength(1);
  });
  it("getExpression finds by id", () => {
    expect(getExpression("lowkey")?.term).toBe("lowkey");
    expect(getExpression("nope")).toBeUndefined();
  });
});
