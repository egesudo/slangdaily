// @vitest-environment node
import Anthropic from "@anthropic-ai/sdk";
import { describe, expect, it } from "vitest";
import { createInviteAccessPolicy } from "@/practice/access";
import type { PracticeModel } from "@/practice/claude";
import { handlePractice, type HandlerDeps } from "@/practice/handler";
import { createMemoryCounterStore } from "@/practice/limits";
import type { StructuredReply } from "@/practice/types";

async function* chunks(parts: string[]) {
  for (const p of parts) yield p;
}

function model(over: Partial<PracticeModel> = {}): PracticeModel {
  return {
    streamReply: () => ({ textStream: chunks(["Hel", "lo ", "there"]), done: Promise.resolve({ refused: false }) }),
    structuredReply: async () => ({
      value: { reply: "Nice", feedback: null } satisfies StructuredReply,
      refused: false,
    }),
    ...over,
  };
}

function deps(m: PracticeModel, perKey = 50): HandlerDeps {
  return {
    model: m,
    access: createInviteAccessPolicy(["abc"]),
    counters: createMemoryCounterStore(),
    limits: { perKey, global: 1000 },
    now: () => new Date("2026-12-13T12:00:00Z"),
  };
}

const post = (body: unknown, code: string | null = "abc") =>
  new Request("http://x/api/practice", {
    method: "POST",
    headers: code ? { "x-invite-code": code } : {},
    body: JSON.stringify(body),
  });

const free = { mode: "free", messages: [{ role: "user", content: "hi" }] };
const expr = { mode: "expression", expressionId: "rizz", messages: [{ role: "user", content: "x" }] };

describe("handlePractice", () => {
  it("rejects without code (401) and bad body (400)", async () => {
    const d = deps(model());
    const r1 = await handlePractice(post(free, null), d);
    expect(r1.status).toBe(401);
    expect((await r1.json()).errorTr).toBe("Davet kodu gerekli");
    const r2 = await handlePractice(post({ mode: "free", messages: [] }), d);
    expect(r2.status).toBe(400);
    expect((await r2.json()).errorTr).toBe("Mesaj geçersiz.");
  });

  it("streams free mode text", async () => {
    const r = await handlePractice(post(free), deps(model()));
    expect(r.status).toBe(200);
    expect(r.headers.get("content-type")).toContain("text/plain");
    expect(r.headers.get("x-remaining")).toBe("49");
    expect(await r.text()).toBe("Hello there");
  });

  it("appends a Turkish note on refusal in free mode", async () => {
    const m = model({
      streamReply: () => ({ textStream: chunks(["no"]), done: Promise.resolve({ refused: true }) }),
    });
    const text = await (await handlePractice(post(free), deps(m))).text();
    expect(text).toBe("no\n\n(Bu konuda yardımcı olamıyorum, başka bir şey deneyelim.)");
  });

  it("returns structured JSON for expression mode", async () => {
    const r = await handlePractice(post(expr), deps(model()));
    expect(r.status).toBe(200);
    expect(await r.json()).toEqual({ reply: "Nice", feedback: null });
  });

  it("502 when structured output is null", async () => {
    const m = model({ structuredReply: async () => ({ value: null, refused: false }) });
    const r = await handlePractice(post(expr), deps(m));
    expect(r.status).toBe(502);
    expect((await r.json()).errorTr).toBe("Yanıt okunamadı, tekrar dener misin?");
  });

  it("friendly reply on structured refusal", async () => {
    const m = model({ structuredReply: async () => ({ value: null, refused: true }) });
    const r = await handlePractice(post(expr), deps(m));
    expect(r.status).toBe(200);
    expect(await r.json()).toEqual({
      reply: "Bu konuda yardımcı olamıyorum, başka bir cümle deneyelim.",
      feedback: null,
    });
  });

  it("503 when the API fails", async () => {
    const err = new Anthropic.APIError(500, undefined, "boom", undefined);
    const m = model({
      structuredReply: async () => {
        throw err;
      },
      streamReply: () => ({
        textStream: (async function* () {
          throw err;
        })(),
        done: Promise.resolve({ refused: false }),
      }),
    });
    const r1 = await handlePractice(post(expr), deps(m));
    expect(r1.status).toBe(503);
    expect((await r1.json()).errorTr).toBe("Şu an bağlanamadım, birazdan tekrar dene.");
    const r2 = await handlePractice(post(free), deps(m));
    expect(r2.status).toBe(503);
  });

  it("429 with errorTr over the limit", async () => {
    const d = deps(model(), 1);
    expect((await handlePractice(post(free), d)).status).toBe(200);
    const r = await handlePractice(post(free), d);
    expect(r.status).toBe(429);
    expect((await r.json()).errorTr).toBe("Bugünkü pratik hakkın doldu, yarın tekrar gel.");
  });
});
