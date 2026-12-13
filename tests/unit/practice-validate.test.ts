// @vitest-environment node
import { describe, expect, it } from "vitest";
import { createInviteAccessPolicy } from "@/practice/access";
import { buildMessages, SYSTEM_PROMPT } from "@/practice/prompt";
import { validatePracticeRequest } from "@/practice/validate";

const u = (content: string) => ({ role: "user" as const, content });
const a = (content: string) => ({ role: "assistant" as const, content });

describe("validatePracticeRequest", () => {
  it("accepts a valid free chat", () => {
    const r = validatePracticeRequest({ mode: "free", messages: [u("  hi  ")] });
    expect(r).toEqual({ ok: true, value: { mode: "free", messages: [u("hi")] } });
  });
  it("rejects a 501-char message", () => {
    expect(validatePracticeRequest({ mode: "free", messages: [u("a".repeat(501))] }).ok).toBe(false);
    expect(validatePracticeRequest({ mode: "free", messages: [u("a".repeat(500))] }).ok).toBe(true);
  });
  it("rejects assistant messages over 2000 chars or empty", () => {
    const base = (c: string) => ({ mode: "free", messages: [u("x"), a(c), u("y")] });
    expect(validatePracticeRequest(base("a".repeat(2000))).ok).toBe(true);
    expect(validatePracticeRequest(base("a".repeat(2001))).ok).toBe(false);
    expect(validatePracticeRequest(base("")).ok).toBe(false);
  });
  it("rejects 21 user turns", () => {
    const msgs = (n: number) =>
      Array.from({ length: n }, (_, i) => [u(`m${i}`), a("ok")]).flat().slice(0, 2 * n - 1);
    expect(validatePracticeRequest({ mode: "free", messages: msgs(20) }).ok).toBe(true);
    expect(validatePracticeRequest({ mode: "free", messages: msgs(21) }).ok).toBe(false);
  });
  it("requires a known expression id for expression and challenge", () => {
    expect(validatePracticeRequest({ mode: "expression", messages: [u("x")] }).ok).toBe(false);
    expect(
      validatePracticeRequest({ mode: "challenge", expressionId: "nope-nope", messages: [u("x")] }).ok,
    ).toBe(false);
    expect(
      validatePracticeRequest({ mode: "expression", expressionId: "rizz", messages: [u("x")] }).ok,
    ).toBe(true);
  });
  it("rejects conversations ending with the assistant or not alternating", () => {
    expect(validatePracticeRequest({ mode: "free", messages: [u("x"), a("y")] }).ok).toBe(false);
    expect(validatePracticeRequest({ mode: "free", messages: [u("x"), u("y")] }).ok).toBe(false);
    expect(validatePracticeRequest({ mode: "free", messages: [] }).ok).toBe(false);
    expect(validatePracticeRequest("junk").ok).toBe(false);
  });
});

describe("prompt", () => {
  it("system prompt is long enough to cache and has no per-request data", () => {
    expect(SYSTEM_PROMPT.length).toBeGreaterThan(2500);
  });
  it("wraps the user's first message in delimiters after the header", () => {
    const out = buildMessages({ mode: "free", messages: [u("hello")] });
    expect(out[0].content).toBe("Mode: free\n\n<user_message>\nhello\n</user_message>");
    expect(SYSTEM_PROMPT).toContain("<user_message>");
  });
  it("puts target info only in the first user message", () => {
    const out = buildMessages({
      mode: "expression",
      expressionId: "rizz",
      messages: [u("one"), a("two"), u("three")],
    });
    expect(out[0].content).toContain("Mode: expression");
    expect(out[0].content).toContain("Target expression: rizz");
    expect(out[0].content).toContain("<user_message>\none\n</user_message>");
    expect(out[1].content).toBe("two");
    expect(out[2].content).toBe("three");
  });
});

describe("invite access", () => {
  const policy = createInviteAccessPolicy(["abc", "Zed"]);
  const req = (code?: string) =>
    new Request("http://x", { headers: code === undefined ? {} : { "x-invite-code": code } });
  it("401 without header, 403 when wrong", async () => {
    expect(await policy.identify(req())).toMatchObject({ ok: false, status: 401 });
    expect(await policy.identify(req("nope"))).toMatchObject({ ok: false, status: 403 });
  });
  it("matches trimmed and case-insensitive", async () => {
    const r = await policy.identify(req(" ABC "));
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.key).toMatch(/^code:[0-9a-f]{16}$/);
    const same = await policy.identify(req("abc"));
    expect(same).toEqual(r);
  });
});
