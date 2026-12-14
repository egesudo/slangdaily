# Quick Quiz Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans. Steps use checkbox syntax.

**Goal:** Ship the 5-question Quick Quiz (meaning and blank) reachable from Today, with explanations, combo, result screen and a stored `quiz_completed` event.
**Architecture:** `lib/quiz.ts` holds the pure question builder (seeded). `/quiz` is a client page with a question → feedback → result state machine. Mascot lines are extended with a quiz context.
**Tech Stack:** Next.js 16, React 19, Tailwind 4, Dexie, Vitest, Playwright.
**Spec:** `docs/superpowers/specs/2026-12-14-quick-quiz-design.md`

## Global Constraints
- Offline and deterministic for a given seed.
- 4 options with distinct labels.
- Motion uses the existing tokens and the single reduced-motion block.
- Copy is Turkish.

## Review Focus
1. **Curly apostrophes.** A term with an apostrophe ("it's giving") must still be found when the dialog uses ’. Unit test in Task 1.
2. **Review pool.** It must exclude today's ids and never duplicate a question. Unit test in Task 1.
3. **Double taps.** A second tap during feedback must not change the answer or the score. e2e test in Task 2.
4. **Reload mid-quiz.** Reloading starts a fresh quiz and must not crash. e2e test in Task 3.
5. **Old backups.** An old backup without quiz events still imports, and a backup with them validates. Unit test in Task 1.

### Task 1: Quiz model
Files:
- `src/lib/quiz.ts`, `tests/unit/quiz.test.ts`
- `src/store/db.ts` (EventType + `quiz_completed`, optional `score`/`total`)
- `src/store/backup.ts`, `tests/unit/backup.test.ts`
- `src/lib/stats.ts` (quiz counts as active)

Produces:
- `findTerm(expr, text): {start,end} | null`
- `buildQuiz({today, review, all, seed}): QuizQuestion[]`

`QuizQuestion` has these fields:
- `kind: "meaning"|"blank"`
- `expressionId`
- `options: {id,label}[]` (4 options)
- `answer: string` (the id)
- `lines?: {speaker,text,blank?:{start,end}}[]`

### Task 2: Quiz page
Files: `src/app/quiz/page.tsx`, `src/components/quiz/*`, globals.css (`quiz-*`), and the TabBar active mapping. The page flows question → feedback → next.

- Options carry `data-testid="quiz-option"` and `data-state` with one of correct, wrong, answer, idle.
- The combo counter is `data-testid="quiz-combo"`.
- The explanation card is `quiz-explain`.
- The progress bar is `quiz-progress`.

### Task 3: Result and entry
- Result screen: `quiz-result`, `quiz-score`, `quiz-review` list, `quiz-retry`, `quiz-home`. On finish, save the `quiz_completed` event.
- Today button: `data-testid="quiz-start"`.
- Run the full e2e gate.
