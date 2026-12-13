// @vitest-environment node
import { afterEach, describe, expect, it, vi } from "vitest";
import { resolvePracticeConfig } from "@/practice/config";

const full = {
  NODE_ENV: "production",
  ANTHROPIC_API_KEY: "k",
  UPSTASH_REDIS_REST_URL: "u",
  UPSTASH_REDIS_REST_TOKEN: "t",
};

describe("resolvePracticeConfig", () => {
  it("production with everything set uses upstash", () => {
    expect(resolvePracticeConfig(full)).toEqual({ ok: true, counters: "upstash" });
  });
  it("production missing any variable is unavailable", () => {
    for (const k of ["ANTHROPIC_API_KEY", "UPSTASH_REDIS_REST_URL", "UPSTASH_REDIS_REST_TOKEN"]) {
      expect(resolvePracticeConfig({ ...full, [k]: "" })).toEqual({ ok: false });
      expect(resolvePracticeConfig({ ...full, [k]: undefined })).toEqual({ ok: false });
    }
  });
  it("outside production falls back to memory counters", () => {
    expect(resolvePracticeConfig({ NODE_ENV: "development" })).toEqual({ ok: true, counters: "memory" });
    expect(resolvePracticeConfig({ NODE_ENV: "test", UPSTASH_REDIS_REST_URL: "u", UPSTASH_REDIS_REST_TOKEN: "t" })).toEqual({
      ok: true,
      counters: "upstash",
    });
  });
});

describe("POST /api/practice in production without config", () => {
  afterEach(() => vi.unstubAllEnvs());
  it("returns 503 with a Turkish message", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("ANTHROPIC_API_KEY", "");
    vi.stubEnv("UPSTASH_REDIS_REST_URL", "");
    vi.stubEnv("UPSTASH_REDIS_REST_TOKEN", "");
    const { POST } = await import("@/app/api/practice/route");
    const res = await POST(new Request("http://x/api/practice", { method: "POST", body: "{}" }));
    expect(res.status).toBe(503);
    expect(await res.json()).toEqual({ errorTr: "Pratik şu an kullanılamıyor." });
  });
});
