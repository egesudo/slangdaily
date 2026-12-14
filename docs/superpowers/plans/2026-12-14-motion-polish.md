# Motion Polish Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Finish the motion gaps (conversation, chat, typing, feedback, number roll, dead CSS) and add auto-advance, growing week bars and a streak glow.
**Architecture:** CSS keyframes/classes in `src/app/globals.css` + small hooks; one new `RollingNumber` component; one new setting.
**Tech Stack:** Next.js 16, React 19, Tailwind 4, Vitest, Playwright.
**Spec:** `docs/superpowers/specs/2026-12-14-motion-polish-design.md`

## Global Constraints
- No new dependencies; durations from tokens; ≤ 400 ms per interaction; transform/opacity only.
- `prefers-reduced-motion: reduce` → no transform motion, no stagger, typing dots static.
- Existing testids keep working; Turkish copy; full e2e must stay green.

## Review Focus
1. Streaming AI reply must not re-trigger bubble enter on every chunk (assert class only on mount).
2. Auto-advance must not fire on the last card, on un-mark, or when the setting is off.
3. RollingNumber must not animate on first render (no motion when opening Today/app).
4. Reduced motion: typing indicator still communicates "busy" (static dots + sr text).
5. Week bars with value 0 still render (no NaN heights).

### Task 1: Conversation stagger, chat bubbles, typing dots, feedback card, dead CSS
- Modify `src/components/learn/ConversationExample.tsx` (each bubble `anim-bubble-in` with inline `animationDelay: i*80ms`, side class `from-left|from-right`), `src/components/practice/ChatThread.tsx` (bubble enter class on mount only; `TypingDots` with three `span.typing-dot`), `src/components/practice/FeedbackCard.tsx` (`anim-slide-up`, verdict icon `pop` once), `src/app/globals.css` (remove unused `card-enter` if still unused).
- Tests: unit `tests/unit/conversation.test.tsx` — 3 lines → 3 bubbles with delays 0/80/160ms and class `anim-bubble-in`; e2e practice: typing indicator has 3 `.typing-dot`; a new assistant bubble has class `anim-bubble-in` and the previous bubble keeps it without re-mount (same element handle).
### Task 2: RollingNumber (Today counter + header streak) and streak glow
- Create `src/components/ui/RollingNumber.tsx`: `RollingNumber({ value, className }: { value: number; className?: string })` — renders current value; when value changes after mount renders outgoing/incoming spans with `roll-out`/`roll-in`; `data-testid` passthrough not needed; sr reads only the current value.
- Use in Today counter ("x/5") and Header streak; Header flame gets `glow` class once when streak increases (not on mount).
- Tests: unit — first render has no `roll-in` element; rerender with new value renders `roll-in` with the new number and `aria-hidden` outgoing; e2e today — after mark learned, counter text contains "1/5".
### Task 3: Auto-advance + setting
- Ayarlar: checkbox/switch `data-testid="auto-advance"` labelled "Öğrendim'den sonra sonraki karta geç", stored as setting `"autoAdvance"` (default true when undefined).
- Today: on transition to learned (not un-mark) and index < total-1 and setting on → after 600 ms call the carousel's go(index+1).
- e2e: mark learned on card 1 → dot-1 becomes active within 2s; with setting off (toggle in Ayarlar) → stays on dot-0 after 1.5s; on last card no change.
### Task 4: Progress week bars grow
- `WeekBars`: bars get `grow-in` (scaleY 0→1 from bottom, 320 ms, 30 ms stagger) once on mount; height 0 still renders.
- e2e progress: bar elements have class `grow-in`; reduced motion → computed animation duration ≈ 0.
### Task 5: Verify
- npm test, typecheck, lint, build, full e2e; screenshots light/dark: Today (counter), Practice with feedback (demo via mocked route as existing practice e2e does), Progress.
