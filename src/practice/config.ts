export type PracticeConfig = { ok: true; counters: "upstash" | "memory" } | { ok: false };

type Env = Record<string, string | undefined>;

/** Production must never fall back to the in-memory counter store (it would not enforce limits across instances). */
export function resolvePracticeConfig(env: Env): PracticeConfig {
  const hasUpstash = Boolean(env.UPSTASH_REDIS_REST_URL && env.UPSTASH_REDIS_REST_TOKEN);
  if (env.NODE_ENV === "production" && !(hasUpstash && env.ANTHROPIC_API_KEY)) {
    return { ok: false };
  }
  return { ok: true, counters: hasUpstash ? "upstash" : "memory" };
}
