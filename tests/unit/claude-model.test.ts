// @vitest-environment node
import type Anthropic from "@anthropic-ai/sdk";
import { describe, expect, it, vi } from "vitest";
import { createClaudeModel } from "@/practice/claude";

function clientReturning(res: unknown) {
  const create = vi.fn(async () => res);
  return { client: { messages: { create } } as unknown as Anthropic, create };
}
const text = (t: string, stop = "end_turn") => ({
  stop_reason: stop,
  content: [{ type: "text", text: t }],
});
const msgs = [{ role: "user" as const, content: "x" }];

describe("createClaudeModel.structuredReply", () => {
  it("parses valid JSON and sends cached system block", async () => {
    const value = { reply: "hi", feedback: null };
    const { client, create } = clientReturning(text(JSON.stringify(value)));
    expect(await createClaudeModel(client).structuredReply(msgs)).toEqual({ value, refused: false });
    const arg = create.mock.calls[0] as unknown as [Record<string, unknown>];
    expect(arg[0].system).toMatchObject([{ type: "text", cache_control: { type: "ephemeral" } }]);
  });
  it("refusal -> refused", async () => {
    const { client } = clientReturning(text("{", "refusal"));
    expect(await createClaudeModel(client).structuredReply(msgs)).toEqual({ value: null, refused: true });
  });
  it("max_tokens -> null value", async () => {
    const { client } = clientReturning(text('{"reply":"cut', "max_tokens"));
    expect(await createClaudeModel(client).structuredReply(msgs)).toEqual({ value: null, refused: false });
  });
  it("invalid JSON or wrong shape -> null value", async () => {
    for (const t of ["not json", '{"reply":1}']) {
      const { client } = clientReturning(text(t));
      expect(await createClaudeModel(client).structuredReply(msgs)).toEqual({ value: null, refused: false });
    }
  });
});
