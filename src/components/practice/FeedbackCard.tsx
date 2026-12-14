"use client";

import { useState } from "react";
import { Check, CircleAlert, CircleCheck, CircleX, Languages, type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/Button";
import type { Feedback } from "@/practice/types";
import { useStatusMap } from "@/store/hooks";
import { useUserStore } from "@/store/provider";

const VERDICTS: Record<Feedback["verdict"], { label: string; Icon: LucideIcon }> = {
  natural: { label: "Doğal", Icon: CircleCheck },
  understandable: { label: "Anlaşılır", Icon: CircleAlert },
  incorrect: { label: "Hatalı", Icon: CircleX },
};

function Row({ title, text }: { title: string; text: string }) {
  return (
    <p className="text-body">
      <span className="block text-micro font-semibold uppercase text-muted">{title}</span>
      {text}
    </p>
  );
}

export function FeedbackCard({
  feedback,
  expressionId,
}: {
  feedback: Feedback;
  expressionId?: string;
}) {
  const store = useUserStore();
  const learned = useStatusMap()?.get(expressionId ?? "") === "learned";
  const [showTr, setShowTr] = useState(false);
  const { label, Icon } = VERDICTS[feedback.verdict];

  return (
    <div
      data-testid="feedback"
      className="anim-slide-up flex flex-col gap-2 rounded-card border border-border bg-surface p-4"
    >
      <p className="inline-flex items-center gap-2 font-heading text-body-lg font-semibold">
        <Icon size={20} className="pop" aria-hidden="true" />
        {label}
      </p>
      {feedback.whatWorked && <Row title="İyi olan" text={feedback.whatWorked} />}
      {feedback.issue && <Row title="Sorun" text={feedback.issue} />}
      {feedback.moreNatural && <Row title="Daha doğal" text={feedback.moreNatural} />}
      <div className="flex flex-wrap gap-2">
        <Button
          data-testid="feedback-tr-toggle"
          aria-expanded={showTr}
          onClick={() => setShowTr((v) => !v)}
        >
          <Languages size={18} aria-hidden="true" />
          Türkçe açıkla
        </Button>
        {feedback.verdict === "natural" && expressionId && !learned && (
          <Button
            variant="primary"
            data-testid="feedback-learn"
            onClick={() => void store.setStatus(expressionId, "learned")}
          >
            Öğrendim olarak işaretle
          </Button>
        )}
        {feedback.verdict === "natural" && expressionId && learned && (
          <span className="inline-flex min-h-11 items-center gap-1 text-small font-medium text-accent-text">
            <Check size={16} aria-hidden="true" />
            Öğrendim olarak işaretlendi
          </span>
        )}
      </div>
      {showTr && (
        <p data-testid="feedback-tr" className="text-body">
          {feedback.explanationTr}
        </p>
      )}
    </div>
  );
}
