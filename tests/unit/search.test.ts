import { describe, it, expect } from "vitest";
import { normalizeForSearch, searchExpressions } from "@/lib/search";
import { getAllExpressions } from "@/content";

const items = getAllExpressions();
const none = { learned: new Set<string>(), notLearned: new Set<string>(), favorites: new Set<string>() };
const search = (q: string, filter: Parameters<typeof searchExpressions>[2] = { status: "all" }, ctx = none) =>
  searchExpressions(items, q, filter, ctx).map((e) => e.id);

describe("normalizeForSearch", () => {
  it("handles Turkish casing and apostrophes", () => {
    expect(normalizeForSearch("İT'S GİVİNG")).toBe("its giving");
    expect(normalizeForSearch("LIT")).toBe("lit");
    expect(normalizeForSearch("lıt")).toBe("lit");
    expect(normalizeForSearch("It’s")).toBe("its");
  });
  it("folds Turkish letters and collapses whitespace", () => {
    expect(normalizeForSearch("  ŞĞÇÖÜ  şğçöü   ")).toBe("sgcou sgcou");
    expect(normalizeForSearch("café")).toBe("cafe");
  });
});

describe("searchExpressions", () => {
  it("empty query returns all in content order", () => {
    expect(search("")).toEqual(items.map((e) => e.id));
  });
  it("finds the-ick/its-giving despite casing", () => {
    expect(search("İt'S GİVİNG")).toContain("its-giving");
    expect(search("ITS giving")).toContain("its-giving");
  });
  it("matches Turkish meaning without dotless i", () => {
    const target = items.find((e) => e.meaningTr.includes("ı"))!;
    const word = target.meaningTr.split(/\s+/).find((w) => /^[a-zçğıöşü]+$/i.test(w) && w.includes("ı"))!;
    expect(search(word.replaceAll("ı", "i"))).toContain(target.id);
  });
  it("ranks term-prefix first", () => {
    expect(search("GHOST")[0]).toBe("ghosting");
  });
  it("ranks term contains above keywords above meaning/explanation", () => {
    const mk = (id: string, over: object) => ({ ...items[0], id, term: "zzz", keywords: [], meaningTr: "x", explanationEn: "x", ...over });
    const list = [
      mk("meaning", { meaningTr: "has foo here" }),
      mk("keyword", { keywords: ["foo"] }),
      mk("contains", { term: "a foo b" }),
      mk("prefix", { term: "foo bar" }),
    ];
    const ids = searchExpressions(list, "foo", { status: "all" }, none).map((e) => e.id);
    expect(ids).toEqual(["prefix", "contains", "keyword", "meaning"]);
  });
  it("combines category and learned filters with AND", () => {
    const learned = new Set(["gg", "slay", "nerf"]);
    const r = search("", { category: "gaming", status: "learned" }, { ...none, learned });
    expect(r.sort()).toEqual(["gg", "nerf"]);
  });
  it("filters not_learned and favorites", () => {
    expect(search("", { status: "not_learned" }, { ...none, notLearned: new Set(["bet"]) })).toEqual(["bet"]);
    expect(search("", { status: "favorites" }, { ...none, favorites: new Set(["mid"]) })).toEqual(["mid"]);
  });
  it("returns nothing for an unmatched query", () => {
    expect(search("qqqqzzzz")).toEqual([]);
  });
});
