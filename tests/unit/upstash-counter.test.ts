// @vitest-environment node
import type { Redis } from "@upstash/redis";
import { describe, expect, it, vi } from "vitest";
import { createUpstashCounterStore } from "@/practice/limits";

describe("createUpstashCounterStore", () => {
  it("increments and sets expiry in one atomic multi", async () => {
    const calls: string[] = [];
    const exec = vi.fn(async () => [3, 1]);
    const tx = {
      incr: (k: string) => (calls.push(`incr ${k}`), tx),
      expire: (k: string, t: number) => (calls.push(`expire ${k} ${t}`), tx),
      exec,
    };
    const redis = { multi: () => tx, get: vi.fn(async () => 7) } as unknown as Redis;
    const store = createUpstashCounterStore(redis);
    expect(await store.incr("k", 100)).toBe(3);
    expect(calls).toEqual(["incr k", "expire k 100"]);
    expect(await store.get("k")).toBe(7);
  });
});
