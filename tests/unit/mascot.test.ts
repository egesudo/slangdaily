import { describe, expect, it } from "vitest";
import { LINE_POOLS, greeting, pickLine, pickMood, type MascotState } from "@/lib/mascot";

const base: MascotState = { context: "today", done: 0, total: 5, streak: 0, streakAtRisk: false, hour: 10 };

describe("pickMood", () => {
  it.each<[Partial<MascotState>, string]>([
    [{ context: "celebrate" }, "cheer"],
    [{ thinking: true }, "thinking"],
    [{ context: "empty" }, "sleepy"],
    [{ done: 5 }, "cheer"],
    [{ done: 2, justLearned: true }, "happy"],
    [{ done: 5, justLearned: true }, "cheer"],
    [{ streakAtRisk: true, streak: 4 }, "worried"],
    [{ streakAtRisk: true, streak: 4, done: 1 }, "idle"],
    [{}, "idle"],
    [{ context: "progress", streak: 3 }, "happy"],
    [{ context: "progress", streak: 3, streakAtRisk: true }, "worried"],
    [{ context: "progress" }, "idle"],
    [{ context: "quiz" }, "idle"],
    [{ context: "quiz", quiz: "correct" }, "happy"],
    [{ context: "quiz", quiz: "combo" }, "cheer"],
    [{ context: "quiz", quiz: "wrong" }, "idle"],
    [{ context: "quiz", quiz: "great" }, "cheer"],
    [{ context: "quiz", quiz: "ok" }, "happy"],
    [{ context: "quiz", quiz: "low" }, "idle"],
  ])("%o → %s", (patch, mood) => {
    expect(pickMood({ ...base, ...patch })).toBe(mood);
  });
});

describe("greeting", () => {
  it("follows the time of day", () => {
    expect(greeting(8)).toBe("Günaydın");
    expect(greeting(14)).toBe("Selam");
    expect(greeting(21)).toBe("İyi akşamlar");
  });
});

describe("pickLine", () => {
  it("is deterministic for the same n and differs for n+1", () => {
    expect(pickLine(base, 3)).toBe(pickLine(base, 3));
    expect(pickLine(base, 3)).not.toBe(pickLine(base, 4));
  });

  it("has at least 4 lines in every pool", () => {
    for (const [key, pool] of Object.entries(LINE_POOLS)) {
      expect(pool.length, key).toBeGreaterThanOrEqual(4);
    }
  });

  it("keeps every filled-in line within 60 characters and fully substituted", () => {
    const worst: MascotState = { ...base, done: 5, total: 5, streak: 999, hour: 20 };
    for (const pool of Object.values(LINE_POOLS)) {
      for (const tpl of pool) {
        const line = tpl
          .replaceAll("{greet}", greeting(worst.hour))
          .replaceAll("{done}", "5")
          .replaceAll("{total}", "5")
          .replaceAll("{left}", "5")
          .replaceAll("{streak}", "999");
        expect(line.length, line).toBeLessThanOrEqual(60);
        expect(line, line).not.toMatch(/[{}]/);
      }
    }
  });

  it("mid-day lines on Today report progress", () => {
    const s = { ...base, done: 2 };
    for (let n = 0; n < 8; n++) expect(pickLine(s, n)).toMatch(/2\/5|3 ifade/);
  });

  it("worried lines name the streak or the risk", () => {
    const s = { ...base, streak: 7, streakAtRisk: true };
    for (let n = 0; n < 4; n++) expect(pickLine(s, n)).toMatch(/7|seri/i);
  });

  it("greets by time of day on a fresh start", () => {
    const lines = Array.from({ length: 4 }, (_, n) => pickLine({ ...base, hour: 21 }, n));
    expect(lines.some((l) => l.includes("İyi akşamlar"))).toBe(true);
    expect(lines.every((l) => !l.includes("{"))).toBe(true);
  });
});
