import { getExpression } from "@/content";
import {
  ChatMessageSchema,
  MAX_ASSISTANT_CHARS,
  MAX_MESSAGE_CHARS,
  MAX_USER_TURNS,
  PracticeModeSchema,
  type ChatMessage,
  type PracticeRequest,
} from "./types";
import { z } from "zod";

const BodySchema = z.object({
  mode: PracticeModeSchema,
  expressionId: z.string().optional(),
  messages: z.array(ChatMessageSchema),
});

type Result = { ok: true; value: PracticeRequest } | { ok: false; error: string };

export function validatePracticeRequest(body: unknown): Result {
  const parsed = BodySchema.safeParse(body);
  if (!parsed.success) return { ok: false, error: "invalid body" };
  const { mode, expressionId, messages } = parsed.data;

  if (mode !== "free") {
    if (!expressionId || !getExpression(expressionId)) {
      return { ok: false, error: "unknown expression" };
    }
  }
  if (messages.length === 0) return { ok: false, error: "no messages" };

  const trimmed: ChatMessage[] = [];
  let userTurns = 0;
  for (const [i, m] of messages.entries()) {
    const expected = i % 2 === 0 ? "user" : "assistant";
    if (m.role !== expected) return { ok: false, error: "roles must alternate from user" };
    if (m.role === "user") {
      userTurns++;
      const content = m.content.trim();
      if (content.length < 1 || content.length > MAX_MESSAGE_CHARS) {
        return { ok: false, error: "message length" };
      }
      trimmed.push({ role: "user", content });
    } else {
      if (m.content.length === 0 || m.content.length > MAX_ASSISTANT_CHARS) {
        return { ok: false, error: "assistant message length" };
      }
      trimmed.push(m);
    }
  }
  if (messages[messages.length - 1].role !== "user") {
    return { ok: false, error: "must end with user" };
  }
  if (userTurns > MAX_USER_TURNS) return { ok: false, error: "too many turns" };

  return {
    ok: true,
    value: {
      mode,
      ...(mode !== "free" ? { expressionId } : {}),
      messages: trimmed,
    },
  };
}
