import { describe, expect, it } from "vitest";
import { orderPickerCandidates, pickChallengeTarget } from "@/practice/targets";

describe("orderPickerCandidates", () => {
  it("orders today, then not learned, then all, without duplicates", () => {
    expect(orderPickerCandidates(["a", "b"], ["b", "c"], ["a", "b", "c", "d", "e"])).toEqual([
      "a", "b", "c", "d", "e",
    ]);
    expect(orderPickerCandidates(["c"], ["a"], ["a", "b", "c"])).toEqual(["c", "a", "b"]);
  });
});

describe("pickChallengeTarget", () => {
  it("picks from today and not learned", () => {
    expect(pickChallengeTarget(["a"], ["b"], ["a", "b", "c"], () => 0)).toBe("a");
    expect(pickChallengeTarget(["a"], ["b"], ["a", "b", "c"], () => 0.99)).toBe("b");
  });
  it("dedupes the pool", () => {
    expect(pickChallengeTarget(["a"], ["a"], ["a", "z"], () => 0.99)).toBe("a");
  });
  it("falls back to all ids when the first two lists are empty", () => {
    expect(pickChallengeTarget([], [], ["x", "y"], () => 0.99)).toBe("y");
  });
});
