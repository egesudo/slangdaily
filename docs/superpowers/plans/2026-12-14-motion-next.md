# Motion Next Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Daily goal ring, forward title flight between list and detail, and cleanup of review leftovers.
**Architecture:** CSS + one small SVG component; View Transitions as progressive enhancement wired through the existing navigation; no new deps.
**Tech Stack:** Next.js 16 App Router, React 19, Tailwind 4, Vitest, Playwright (Chromium supports View Transitions).
**Spec:** `docs/superpowers/specs/2026-12-14-motion-next-design.md`

## Global Constraints
- No new dependencies; tokens only; ≤ 400 ms; transform/opacity (plus stroke-dashoffset for the ring).
- Reduced motion honoured; existing testids keep working; Turkish copy; full e2e stays green.

## Review Focus
1. Title flight must never leave the page stuck/blank if navigation fails or is slow (timeout fallback ≤ 1 s).
2. Two elements must never share the same `view-transition-name` at once (e.g. a term visible twice in a list) — only the tapped row gets the name.
3. Ring with 0/5 renders an empty track (no NaN offsets); total 0 (empty library) hides the ring.
4. Back navigation never runs a view transition.

### Task 1: Daily goal ring
- Create `src/components/learn/GoalRing.tsx`: `GoalRing({ done, total }: { done: number; total: number })`, `data-testid="goal-ring"`, `data-progress={done/total}` rounded to 2 decimals, ✓ `data-testid="goal-ring-check"` only when done===total.
- Use in `src/app/page.tsx` next to the counter.
- Tests: unit (0/5 → strokeDashoffset equals circumference; 5/5 → check present; aria-label "Günlük hedef: 2/5"); e2e today (after one learned → data-progress "0.2").
### Task 2: Title flight
- Source term elements get a `view-transition-name` only at tap time; detail h1 has `view-transition-name: expr-title`; navigation wrapped in `document.startViewTransition` when available and not reduced motion, resolving when the detail page has rendered (or after 1 s); RouteTransition skips its CSS class during a view transition.
- e2e (Chromium): clicking `row-lowkey` navigates to `/e/lowkey` with the detail h1 visible; during the transition `document.documentElement` has class/attribute marking it (assert via `page.evaluate` that `startViewTransition` was called once, e.g. a `data-vt` counter); back navigation does not call it; reduced motion does not call it.
### Task 3: Leftovers
- M10, M13, M14, M8, M11 as in the spec; tests: stagger not re-applied after empty→results (class absent on second render), skeleton has `role="status"` + sr text "Yükleniyor", no `passive` prop remains (grep in test), existing e2e green.
