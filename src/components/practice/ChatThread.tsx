import { useState } from "react";
import { Lemu } from "@/components/mascot/Lemu";
import { RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/Button";
import type { ChatMessage, Feedback } from "@/practice/types";
import { FeedbackCard } from "./FeedbackCard";

function Bubble({ role, children }: { role: ChatMessage["role"]; children: React.ReactNode }) {
  const mine = role === "user";
  return (
    <div
      data-testid={`msg-${role}`}
      className={`anim-bubble-in ${mine ? "from-right" : "from-left"} max-w-[85%] whitespace-pre-wrap rounded-card px-3 py-2 text-body ${
        mine ? "self-end bg-ink text-bg" : "self-start border border-border bg-surface"
      }`}
    >
      {children}
    </div>
  );
}

export function ChatThread({
  messages,
  feedback,
  expressionId,
  streaming,
  pending,
  error,
  onRetry,
  mascot = false,
}: {
  messages: ChatMessage[];
  feedback: (Feedback | null)[];
  expressionId?: string;
  streaming: string;
  pending: boolean;
  error: string | null;
  onRetry: () => void;
  /** Show a small thinking Lemu beside the typing dots. */
  mascot?: boolean;
}) {
  // Messages already there when the thread opens (a restored session) stay still; only new ones animate.
  const [restored] = useState(messages.length);
  // One keyed list: the streaming bubble becomes the final message in place
  // (same key), so it neither re-mounts nor replays its enter animation.
  const rows = messages.map((m, i) => ({
    key: i,
    role: m.role,
    text: m.content,
    feedback: feedback[i] ?? null,
    live: i === messages.length - 1 && m.role === "assistant",
  }));
  if (pending && streaming) {
    rows.push({ key: messages.length, role: "assistant", text: streaming, feedback: null, live: true });
  }

  return (
    <div data-testid="thread" className="flex flex-col gap-3">
      {rows.map((r) => (
        <div
          key={r.key}
          data-restored={r.key < restored ? "true" : undefined}
          className={`flex flex-col gap-2 ${r.key < restored ? "no-anim" : ""}`}
          aria-live={r.live ? "polite" : undefined}
        >
          <Bubble role={r.role}>{r.text}</Bubble>
          {r.feedback && <FeedbackCard feedback={r.feedback} expressionId={expressionId} />}
        </div>
      ))}
      {pending && !streaming && (
        <div
          data-testid="typing"
          role="status"
          className="anim-bubble-in from-left self-start rounded-card border border-border bg-surface px-3 py-3 text-muted"
        >
          <span className="sr-only">Yazıyor…</span>
          <span aria-hidden="true" className="flex items-center gap-1">
            {mascot && <Lemu mood="thinking" size={32} branch={false} className="-my-2 mr-1" />}
            <span className="typing-dot" />
            <span className="typing-dot" />
            <span className="typing-dot" />
          </span>
        </div>
      )}
      {error && !pending && (
        <div role="alert" className="flex flex-col items-end gap-2">
          <p data-testid="chat-error" className="text-small font-medium text-danger">
            {error}
          </p>
          <Button data-testid="retry" onClick={onRetry}>
            <RefreshCw size={20} aria-hidden="true" />
            Tekrar dene
          </Button>
        </div>
      )}
    </div>
  );
}
