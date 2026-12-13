import { RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/Button";
import type { ChatMessage, Feedback } from "@/practice/types";
import { FeedbackCard } from "./FeedbackCard";

function Bubble({ role, children }: { role: ChatMessage["role"]; children: React.ReactNode }) {
  const mine = role === "user";
  return (
    <div
      data-testid={`msg-${role}`}
      className={`anim-bubble max-w-[85%] whitespace-pre-wrap rounded-card px-3 py-2 text-body ${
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
}: {
  messages: ChatMessage[];
  feedback: (Feedback | null)[];
  expressionId?: string;
  streaming: string;
  pending: boolean;
  error: string | null;
  onRetry: () => void;
}) {
  return (
    <div data-testid="thread" className="flex flex-col gap-3">
      {messages.map((m, i) => (
        <div
          key={i}
          className="flex flex-col gap-2"
          aria-live={i === messages.length - 1 && m.role === "assistant" ? "polite" : undefined}
        >
          <Bubble role={m.role}>{m.content}</Bubble>
          {feedback[i] && <FeedbackCard feedback={feedback[i]!} expressionId={expressionId} />}
        </div>
      ))}
      {pending && streaming && (
        <div aria-live="polite" className="flex flex-col">
          <Bubble role="assistant">{streaming}</Bubble>
        </div>
      )}
      {pending && !streaming && (
        <div
          data-testid="typing"
          role="status"
          className="self-start rounded-card border border-border bg-surface px-3 py-2 text-muted animate-pulse"
        >
          <span className="sr-only">Yazıyor…</span>
          <span aria-hidden="true">•••</span>
        </div>
      )}
      {error && !pending && (
        <div role="alert" className="flex flex-col items-end gap-2">
          <p data-testid="chat-error" className="text-small font-medium text-danger">
            {error}
          </p>
          <Button data-testid="retry" onClick={onRetry}>
            <RefreshCw size={18} aria-hidden="true" />
            Tekrar dene
          </Button>
        </div>
      )}
    </div>
  );
}
