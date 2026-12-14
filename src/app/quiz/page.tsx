"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { QuizQuestionView } from "@/components/quiz/QuizQuestionView";
import { QuizResult } from "@/components/quiz/QuizResult";
import { StreakFlame } from "@/components/icons/BrandIcons";
import { useShowMascot } from "@/components/mascot/hooks";
import { MascotBubble } from "@/components/mascot/MascotBubble";
import { Button } from "@/components/ui/Button";
import { SkeletonBlock } from "@/components/ui/Skeleton";
import { getAllExpressions, getExpression, getExpressions, type Expression } from "@/content";
import { localDateKey } from "@/lib/dates";
import { fx } from "@/lib/fx";
import { buildQuiz, type QuizQuestion } from "@/lib/quiz";
import { useTodayAssignment } from "@/lib/useToday";
import { useStatusMap } from "@/store/hooks";
import { useUserStore } from "@/store/provider";

interface Run {
  seed: number;
  questions: QuizQuestion[];
  index: number;
  picked: string | null;
  score: number;
  combo: number;
  wrong: string[];
  done: boolean;
}

export default function QuizPage() {
  const store = useUserStore();
  const assignment = useTodayAssignment();
  const statusMap = useStatusMap();
  const showMascot = useShowMascot();
  const [run, setRun] = useState<Run | null>(null);

  const start = (seed: number) => {
    if (!assignment || !statusMap) return;
    const today = getExpressions(assignment.ids);
    const review = [...statusMap]
      .filter(([id, s]) => s === "learned" && !assignment.ids.includes(id))
      .map(([id]) => getExpression(id))
      .filter((e): e is Expression => !!e);
    const questions = buildQuiz({ today, review, all: getAllExpressions(), seed });
    setRun({ seed, questions, index: 0, picked: null, score: 0, combo: 0, wrong: [], done: false });
  };

  // Build once the data is there (render-time state init; it never rebuilds mid-quiz).
  if (!run && assignment && statusMap) start(assignment.ids.join("").length * 7919 + statusMap.size);

  if (!run) return <SkeletonBlock className="h-[480px]" />;

  const q = run.questions[run.index];
  const total = run.questions.length;
  const picked = run.picked;
  const right = picked !== null && picked === q?.answer;

  function pick(id: string) {
    if (run && run.picked === null && !run.done) fx(id === run.questions[run.index].answer ? "correct" : "wrong");
    setRun((r) => {
      if (!r || r.picked !== null || r.done) return r; // one answer per question
      const ok = id === r.questions[r.index].answer;
      return {
        ...r,
        picked: id,
        score: r.score + (ok ? 1 : 0),
        combo: ok ? r.combo + 1 : 0,
        wrong: ok ? r.wrong : [...r.wrong, r.questions[r.index].expressionId],
      };
    });
  }

  function next() {
    if (!run) return;
    if (run.index + 1 < total) {
      setRun({ ...run, index: run.index + 1, picked: null });
      return;
    }
    setRun({ ...run, done: true });
    const now = new Date();
    void store.addEvent({ type: "quiz_completed", at: now.getTime(), date: localDateKey(now), score: run.score, total });
  }

  return (
    <section className="flex flex-col gap-4">
      <div className="flex items-center gap-2">
        <Link
          href="/"
          aria-label="Bugün'e dön"
          className="press -ml-2 inline-flex size-11 items-center justify-center rounded-full"
        >
          <ChevronLeft size={24} aria-hidden="true" />
        </Link>
        <h1 className="font-heading text-h2 font-bold">Hızlı Test</h1>
        {!run.done && run.combo >= 2 && (
          <span
            key={run.combo}
            data-testid="quiz-combo"
            className="pop ml-auto inline-flex items-center gap-1 rounded-full border-2 border-ink bg-surface px-2.5 py-0.5 text-small font-bold"
          >
            <StreakFlame size={16} />
            {run.combo}x
          </span>
        )}
      </div>

      {run.done ? (
        <QuizResult
          score={run.score}
          total={total}
          wrong={getExpressions(run.wrong)}
          showMascot={showMascot === true}
          onRetry={() => start(run.seed + 1)}
        />
      ) : (
        <>
          <div
            data-testid="quiz-progress"
            role="progressbar"
            aria-label="Soru"
            aria-valuemin={1}
            aria-valuemax={total}
            aria-valuenow={run.index + 1}
            aria-valuetext={`${run.index + 1} / ${total}`}
            className="flex gap-1.5"
          >
            {run.questions.map((_, i) => (
              <span
                key={i}
                className={`quiz-seg h-2 flex-1 rounded-full border border-ink ${
                  i < run.index || (i === run.index && picked !== null) ? "bg-ink" : i === run.index ? "bg-accent" : "bg-transparent"
                }`}
              />
            ))}
          </div>

          {showMascot && (
            <MascotBubble
              size={64}
              state={{
                context: "quiz",
                quiz: picked === null ? "start" : right ? (run.combo >= 3 ? "combo" : "correct") : "wrong",
                done: run.score,
                total,
                streak: run.combo,
                streakAtRisk: false,
              }}
            />
          )}

          <QuizQuestionView key={`${run.seed}-${run.index}`} question={q} picked={picked} onPick={pick} />

          {picked !== null && (
            <Button
              variant="primary"
              data-testid="quiz-next"
              autoFocus
              onClick={next}
              className="anim-slide-up w-full"
            >
              {run.index + 1 < total ? "Devam" : "Sonucu gör"}
            </Button>
          )}
        </>
      )}
    </section>
  );
}
