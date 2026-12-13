import type { Redis } from "@upstash/redis";

export interface CounterStore {
  incr(key: string, ttlSeconds: number): Promise<number>;
  get(key: string): Promise<number>;
}

const TTL_SECONDS = 172800; // 48h

export function createMemoryCounterStore(): CounterStore {
  const counts = new Map<string, number>();
  return {
    async incr(key) {
      const n = (counts.get(key) ?? 0) + 1;
      counts.set(key, n);
      return n;
    },
    async get(key) {
      return counts.get(key) ?? 0;
    },
  };
}

export function createUpstashCounterStore(redis: Redis): CounterStore {
  return {
    async incr(key, ttlSeconds) {
      // One round trip, atomic: a crash cannot leave a counter without expiry.
      const [n] = await redis.multi().incr(key).expire(key, ttlSeconds).exec<[number, number]>();
      return n;
    },
    async get(key) {
      return Number((await redis.get<number>(key)) ?? 0);
    },
  };
}

export async function consumeQuota(
  store: CounterStore,
  key: string,
  dateKeyUtc: string,
  limits: { perKey: number; global: number },
): Promise<{ ok: true; remaining: number } | { ok: false; reason: "key" | "global" }> {
  const keyCount = await store.incr(`q:${dateKeyUtc}:${key}`, TTL_SECONDS);
  if (keyCount > limits.perKey) return { ok: false, reason: "key" };
  const globalCount = await store.incr(`q:${dateKeyUtc}:global`, TTL_SECONDS);
  if (globalCount > limits.global) return { ok: false, reason: "global" };
  return { ok: true, remaining: limits.perKey - keyCount };
}
