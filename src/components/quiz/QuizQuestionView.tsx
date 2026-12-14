"use client";

import { Check, X } from "lucide-react";
import { getExpression } from "@/content";
import type { QuizLine, QuizQuestion } from "@/lib/quiz";

type OptionState = "idle" | "correct" | "wrong" | "answer" | "dim";

function stateOf(id: string, q: QuizQuestion, picked: string | null): OptionState {
  if (picked === null) return "idle";
  if (id === picked) return id === q.answer ? "correct" : "wrong";
  if (id === q.answer) return "answer";
  return "dim";
}

const OPTION_CLASS: Record<OptionState, string> = {
  idle: "border-ink bg-surface block-press shadow-block",
  correct: "border-ink bg-[var(--quiz-right)] text-[var(--cat-ink)] anim-check-pop",
  wrong: "quiz-shake border-ink bg-[var(--quiz-wrong)] text-[var(--quiz-wrong-text)]",
  answer: "border-[var(--quiz-right-text)] border-dashed bg-surface",
  dim: "border-border bg-surface opacity-55",
};

function Line({ line, revealed, label }: { line: QuizLine; revealed: boolean; label?: string }) {
  const b = line.blank;
  return (
    <li className={`flex ${line.speaker === "A" ? "justify-start" : "justify-end"}`}>
      <span
        className={`max-w-[85%] rounded-card border border-border px-3 py-2 text-body ${
          line.speaker === "A" ? "bg-surface" : "bg-border"
        }`}
      >
        <span className="sr-only">{line.speaker}: </span>
        {b ? (
          <>
            {line.text.slice(0, b.start)}
            {revealed ? (
              <mark className="rounded bg-accent px-1 font-semibold text-on-accent">{label}</mark>
            ) : (
              <span data-testid="quiz-blank" className="quiz-blank" aria-label="boşluk">
                &nbsp;
              </span>
            )}
            {line.text.slice(b.end)}
          </>
        ) : (
          line.text
        )}
      </span>
    </li>
  );
}

export function QuizQuestionView({
  question: q,
  picked,
  onPick,
}: {
  question: QuizQuestion;
  picked: string | null;
  onPick: (id: string) => void;
}) {
  const target = getExpression(q.expressionId);
  const answerLabel = q.options.find((o) => o.id === q.answer)?.label;
  const right = picked !== null && picked === q.answer;
  return (
    <div className="quiz-card-in flex flex-col gap-4">
      <div
        data-testid="quiz-question"
        data-expression={q.expressionId}
        data-kind={q.kind}
        className="flex flex-col gap-3 rounded-card border-2 border-ink bg-surface p-4"
      >
        <p className="text-micro font-semibold uppercase tracking-[0.04em] text-muted">
          {q.kind === "meaning" ? "Bu ifade ne anlama geliyor?" : "Boşluğa hangisi gelir?"}
        </p>
        {q.kind === "meaning" ? (
          <p className="font-heading text-display font-bold">{target?.term}</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {q.lines!.map((l, i) => (
              <Line key={i} line={l} revealed={picked !== null} label={answerLabel} />
            ))}
          </ul>
        )}
      </div>

      <ul className="flex flex-col gap-2.5" aria-label="Seçenekler">
        {q.options.map((o) => {
          const st = stateOf(o.id, q, picked);
          return (
            <li key={o.id}>
              <button
                type="button"
                data-testid="quiz-option"
                data-id={o.id}
                data-state={st}
                disabled={picked !== null}
                onClick={() => onPick(o.id)}
                className={`flex min-h-12 w-full items-center gap-3 rounded-button border-2 px-4 py-2.5 text-left text-body font-medium transition-colors duration-[var(--dur-fast)] disabled:cursor-default ${OPTION_CLASS[st]}`}
              >
                <span className="flex-1">{o.label}</span>
                {st === "correct" && <Check size={20} aria-hidden="true" />}
                {st === "answer" && <Check size={20} aria-hidden="true" className="text-[var(--quiz-right-text)]" />}
                {st === "wrong" && <X size={20} aria-hidden="true" />}
              </button>
            </li>
          );
        })}
      </ul>

      <p data-testid="quiz-feedback" aria-live="assertive" className="sr-only">
        {picked === null ? "" : right ? "Doğru!" : `Yanlış. Doğru cevap: ${answerLabel}`}
      </p>

      {picked !== null && !right && target && (
        <div
          data-testid="quiz-explain"
          className="anim-slide-up flex flex-col gap-1.5 rounded-card border-2 border-dashed border-ink bg-surface p-4"
        >
          <p className="text-micro font-semibold uppercase tracking-[0.04em] text-muted">Doğru cevap</p>
          <p className="font-heading text-h2 font-bold">{target.term}</p>
          <p className="text-body">{target.meaningTr}</p>
          <p className="text-small text-muted">{target.explanationEn}</p>
        </div>
      )}
    </div>
  );
}
