import { describe, expect, it } from "vitest";
import { deckOrder, defer, swipeDecision } from "@/lib/deck";

const learned = (set: string[]) => (id: string) => set.includes(id);

describe("deckOrder", () => {
  it("keeps not-learned ids in order", () => {
    expect(deckOrder(["a", "b", "c"], learned(["b"]), [])).toEqual(["a", "c"]);
  });
  it("moves deferred ids to the back in deferral order", () => {
    expect(deckOrder(["a", "b", "c", "d"], learned([]), ["b", "a"])).toEqual(["c", "d", "b", "a"]);
  });
  it("drops deferred ids that are learned or unknown", () => {
    expect(deckOrder(["a", "b"], learned(["a"]), ["a", "x"])).toEqual(["b"]);
  });
  it("is empty when everything is learned", () => {
    expect(deckOrder(["a"], learned(["a"]), [])).toEqual([]);
  });
});

describe("defer", () => {
  it("appends once and re-defers to the back", () => {
    expect(defer(["a", "b"], "a")).toEqual(["b", "a"]);
    expect(defer([], "c")).toEqual(["c"]);
  });
});

describe("swipeDecision", () => {
  it("needs 30% of the width without a fling", () => {
    expect(swipeDecision(89, 0, 300)).toBeNull();
    expect(swipeDecision(90, 0, 300)).toBe("learned");
    expect(swipeDecision(-90, 0, 300)).toBe("later");
  });
  it("accepts a short quick fling in the same direction", () => {
    expect(swipeDecision(30, 0.8, 300)).toBe("learned");
    expect(swipeDecision(-30, -0.8, 300)).toBe("later");
  });
  it("ignores tiny or reversed flings", () => {
    expect(swipeDecision(10, 2, 300)).toBeNull();
    expect(swipeDecision(40, -0.9, 300)).toBeNull();
  });
});
