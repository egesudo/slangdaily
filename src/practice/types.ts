export type PracticeMode = "free" | "expression" | "challenge";

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export interface Feedback {
  verdict: "natural" | "understandable" | "incorrect";
  whatWorked: string | null;
  issue: string | null;
  moreNatural: string | null;
  explanationTr: string;
}

export interface StructuredReply {
  reply: string;
  feedback: Feedback | null;
}
