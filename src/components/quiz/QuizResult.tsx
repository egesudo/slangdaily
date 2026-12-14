"use client";

import Link from "next/link";
import { RotateCcw } from "lucide-react";
import { Burst } from "@/components/decor/Burst";
import { ExpressionRow } from "@/components/learn/ExpressionRow";
import { MascotBubble } from "@/components/mascot/MascotBubble";
import { Button } from "@/components/ui/Button";
import { RollingNumber } from "@/components/ui/RollingNumber";
import type { Expression } from "@/content";

export function QuizResult({
  score,
  total,
  wrong,
  showMascot,
  onRetry,
}: {
  score: number;
  total: number;
  wrong: Expression[];
  showMascot: boolean;
  onRetry: () => void;
}) {
  const band = score >= total - 1 ? "great" : score >= 2 ? "ok" : "low";
  return (
    <div data-testid="quiz-result" className="quiz-card-in flex flex-col gap-5">
      {showMascot && (
        <MascotBubble
          size={96}
          state={{ context: "quiz", quiz: band, done: score, total, streak: 0, streakAtRisk: false }}
        />
      )}
      <div className="relative flex flex-col items-center gap-1 rounded-card border-2 border-ink bg-surface px-4 py-6 text-center shadow-block">
        {score === total && total > 0 && <Burst variant="perfect" className="-top-24" />}
        <p className="text-micro font-semibold uppercase tracking-[0.04em] text-muted">Skorun</p>
        <p data-testid="quiz-score" aria-live="polite" className="font-heading text-display font-bold">
          <RollingNumber value={score} />/{total}
        </p>
      </div>

      {wrong.length > 0 && (
        <section data-testid="quiz-review" aria-labelledby="quiz-review-title" className="flex flex-col gap-2">
          <h2 id="quiz-review-title" className="font-heading text-h2 font-semibold">
            Tekrar et
          </h2>
          {wrong.map((e) => (
            <ExpressionRow key={e.id} expression={e} />
          ))}
        </section>
      )}

      <div className="flex flex-col gap-2">
        <Button variant="primary" data-testid="quiz-retry" onClick={onRetry} className="w-full">
          <RotateCcw size={20} aria-hidden="true" />
          Yeniden dene
        </Button>
        <Link
          href="/"
          data-testid="quiz-home"
          className="press inline-flex min-h-11 items-center justify-center rounded-button border border-border bg-surface font-semibold"
        >
          Bugün&apos;e dön
        </Link>
      </div>
    </div>
  );
}
