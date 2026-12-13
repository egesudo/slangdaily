// @vitest-environment node
import { describe, expect, it } from "vitest";
import { consumeQuota, createMemoryCounterStore } from "@/practice/limits";

describe("consumeQuota", () => {
  it("allows 50 calls per key and blocks the 51st", async () => {
    const s = createMemoryCounterStore();
    const lim = { perKey: 50, global: 1000 };
    for (let i = 0; i < 50; i++) {
      expect((await consumeQuota(s, "k", "2026-12-13", lim)).ok).toBe(true);
    }
    expect(await consumeQuota(s, "k", "2026-12-13", lim)).toEqual({ ok: false, reason: "key" });
  });
  it("enforces the global limit across keys", async () => {
    const s = createMemoryCounterStore();
    const lim = { perKey: 50, global: 2 };
    expect((await consumeQuota(s, "a", "d", lim)).ok).toBe(true);
    expect((await consumeQuota(s, "b", "d", lim)).ok).toBe(true);
    expect(await consumeQuota(s, "c", "d", lim)).toEqual({ ok: false, reason: "global" });
  });
  it("a new UTC date starts fresh", async () => {
    const s = createMemoryCounterStore();
    const lim = { perKey: 1, global: 10 };
    await consumeQuota(s, "k", "d1", lim);
    expect((await consumeQuota(s, "k", "d2", lim)).ok).toBe(true);
  });
});
