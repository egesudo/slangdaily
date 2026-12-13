import { z } from "zod";

export const PracticeModeSchema = z.enum(["free", "expression", "challenge"]);
export type PracticeMode = z.infer<typeof PracticeModeSchema>;

export const ChatMessageSchema = z.object({
  role: z.enum(["user", "assistant"]),
  content: z.string(),
});
export type ChatMessage = z.infer<typeof ChatMessageSchema>;

export const FeedbackSchema = z.object({
  verdict: z.enum(["natural", "understandable", "incorrect"]),
  whatWorked: z.string().nullable(),
  issue: z.string().nullable(),
  moreNatural: z.string().nullable(),
  explanationTr: z.string(),
});
export type Feedback = z.infer<typeof FeedbackSchema>;

export const StructuredReplySchema = z.object({
  reply: z.string(),
  feedback: FeedbackSchema.nullable(),
});
export type StructuredReply = z.infer<typeof StructuredReplySchema>;

export interface PracticeRequest {
  mode: PracticeMode;
  expressionId?: string;
  messages: ChatMessage[];
}

export const MAX_MESSAGE_CHARS = 500;
export const MAX_USER_TURNS = 20;
export const MAX_ASSISTANT_CHARS = 2000;
export const MAX_BODY_BYTES = 64 * 1024;
