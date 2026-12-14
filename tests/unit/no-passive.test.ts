import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? walk(p) : /\.(tsx?|css)$/.test(p) ? [p] : [];
  });
}

describe("no test-only props", () => {
  it("the `passive` prop is gone from src", () => {
    const hits = walk("src").filter((f) => /\bpassive\b/.test(readFileSync(f, "utf8")));
    expect(hits).toEqual([]);
  });
});

describe("icon sizes", () => {
  it("Lucide controls use 20, the tab bar 24 (no stray 18/22)", () => {
    const hits = walk("src").filter((f) => /<(?!Category|Logo|Streak|Celebration)[A-Z]\w*\s+size=\{(18|22)\}/.test(readFileSync(f, "utf8")));
    expect(hits).toEqual([]);
  });
});
