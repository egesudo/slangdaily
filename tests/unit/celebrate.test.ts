import { describe, expect, it } from "vitest";
import { shouldCelebrate } from "@/lib/celebrate";

const D = "2026-12-13";

describe("shouldCelebrate", () => {
  it("fires on the transition to all learned", () => {
    expect(shouldCelebrate(4, 5, 5, undefined, D)).toBe(true);
  });
  it("does not fire when already complete on load", () => {
    expect(shouldCelebrate(5, 5, 5, undefined, D)).toBe(false);
  });
  it("fires once per day", () => {
    expect(shouldCelebrate(4, 5, 5, D, D)).toBe(false);
    expect(shouldCelebrate(4, 5, 5, "2026-12-12", D)).toBe(true);
  });
  it("does not fire before the goal is reached", () => {
    expect(shouldCelebrate(3, 4, 5, undefined, D)).toBe(false);
  });
  it("ignores an empty day", () => {
    expect(shouldCelebrate(0, 0, 0, undefined, D)).toBe(false);
  });
});
