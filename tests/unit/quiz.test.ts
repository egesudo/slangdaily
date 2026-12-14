import { describe, expect, it } from "vitest";
import { getAllExpressions, getExpression, type Expression } from "@/content";
import { buildQuiz, findTerm } from "@/lib/quiz";

const all = getAllExpressions();
const byId = (id: string) => getExpression(id) as Expression;

describe("findTerm", () => {
  it("finds the term case-insensitively on word boundaries", () => {
    const e = byId("slay");
    expect(findTerm(e, "Slay, queen!")).toEqual({ start: 0, end: 4 });
    expect(findTerm(e, "Massacre")).toBeNull();
  });
  it("finds an inflected keyword form sharing the stem", () => {
    const text = "Of course it did. You slayed!";
    const r = findTerm(byId("slay"), text)!;
    expect(text.slice(r.start, r.end)).toBe("slayed");
  });
  it("matches across straight and curly apostrophes", () => {
    const e = { ...byId("slay"), term: "it's giving", keywords: [] } as Expression;
    const text = "Honestly, it’s giving main character.";
    const r = findTerm(e, text)!;
    expect(text.slice(r.start, r.end)).toBe("it’s giving");
  });
});

describe("buildQuiz", () => {
  const today = all.slice(0, 5);
  const review = all.slice(5, 12);

  it("asks 5 unique questions: 3 from today, 2 from review", () => {
    const q = buildQuiz({ today, review, all, seed: 1 });
    expect(q).toHaveLength(5);
    const ids = q.map((x) => x.expressionId);
    expect(new Set(ids).size).toBe(5);
    expect(ids.filter((id) => today.some((e) => e.id === id))).toHaveLength(3);
    expect(ids.filter((id) => review.some((e) => e.id === id))).toHaveLength(2);
  });

  it("falls back to today when there is nothing to review, and ignores review ids from today", () => {
    const q = buildQuiz({ today, review: [today[0]], all, seed: 2 });
    expect(q).toHaveLength(5);
    expect(new Set(q.map((x) => x.expressionId))).toEqual(new Set(today.map((e) => e.id)));
  });

  it("gives 4 options with distinct labels including the answer", () => {
    for (let seed = 1; seed < 20; seed++) {
      for (const q of buildQuiz({ today, review, all, seed })) {
        expect(q.options).toHaveLength(4);
        expect(new Set(q.options.map((o) => o.label.toLowerCase())).size).toBe(4);
        expect(new Set(q.options.map((o) => o.id)).size).toBe(4);
        expect(q.options.some((o) => o.id === q.answer)).toBe(true);
        expect(q.answer).toBe(q.expressionId);
      }
    }
  });

  it("meaning questions offer Turkish meanings; blank questions hide the term in a line", () => {
    const kinds = new Set<string>();
    for (let seed = 1; seed < 20; seed++) {
      for (const q of buildQuiz({ today, review, all, seed })) {
        kinds.add(q.kind);
        const e = byId(q.expressionId);
        const right = q.options.find((o) => o.id === q.answer)!;
        if (q.kind === "meaning") {
          expect(right.label).toBe(e.meaningTr);
        } else {
          const blanked = q.lines!.filter((l) => l.blank);
          expect(blanked).toHaveLength(1);
          const l = blanked[0];
          expect(l.text.slice(l.blank!.start, l.blank!.end)).toBe(right.label);
        }
      }
    }
    expect(kinds).toEqual(new Set(["meaning", "blank"]));
  });

  it("is deterministic per seed", () => {
    expect(buildQuiz({ today, review, all, seed: 7 })).toEqual(buildQuiz({ today, review, all, seed: 7 }));
    expect(buildQuiz({ today, review, all, seed: 7 })).not.toEqual(buildQuiz({ today, review, all, seed: 8 }));
  });
});
