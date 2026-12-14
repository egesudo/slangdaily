# Quick Quiz — design (Phase 2 of 4)

## Intent
Turn passive reading into active recall. Users test themselves on today's expressions and on earlier ones, which strengthens learning and gives a short, replayable loop that keeps them in the app.

## Decisions (owner)
- Entry: a "Hızlı Test" button on Today. Question pool: today's 5 plus a review of earlier learned expressions.
- Question types: **meaning** (term → pick 1 of 4 Turkish meanings) and **blank** (example dialog with the expression blanked → pick 1 of 4 expressions).
- A wrong answer is explained, not punished: the correct answer is highlighted, the meaning and an example are shown, and the expression goes onto an end-of-quiz "Tekrar et" list. Learning status does not change.

## My calls
- Route `/quiz`, a full page. The tab bar keeps Bugün active. 5 questions: 3 from today and 2 from earlier learned expressions (falling back to today).
- The kind is mixed. Blank is used only when the term (or a keyword form sharing its first 3 letters, e.g. "slayed") occurs in an example line; otherwise the question falls back to meaning.
- Distractors are 3 other random expressions with distinct labels.
- The in-quiz combo counter ("🔥2x") counts consecutive correct answers. Lemu reacts:
  - correct → happy
  - 3+ combo → cheer
  - wrong → idle with an encouraging line
- Result screen:
  - score with RollingNumber
  - Lemu: cheer for ≥4, happy for ≥2, otherwise idle
  - "Tekrar et" list linking to details
  - "Yeniden dene" and "Bugün'e dön"
- A completed quiz is saved as event `quiz_completed {score,total}` (the backup schema accepts it). It counts as an active day for the streak.
- Accessibility:
  - the result is announced with aria-live
  - no shake under reduced motion
  - options are buttons at least 44px tall

## Non-goals
XP and badges (Phase 3), haptics or sound (Phase 3), timed questions, changing learning status.

## Approaches
1. Pure question builder in `lib/quiz.ts` with a seeded RNG, plus a client page (chosen): testable and offline.
2. AI-generated questions: costs money, needs a network connection, and is unpredictable.
3. Static hand-written quiz bank: needs extra content work and doesn't scale.
