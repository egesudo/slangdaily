# Explore Categories Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Colour icon badges, counts, ✓ selection and scroll hint for Explore categories; badges in rows; readable segmented counts.
**Architecture:** One new presentational component (`CategoryBadge`) reused by chips and rows; Explore chip row gains a scroll-state hook for edge fades; `Segmented` gains an optional count.
**Tech Stack:** Next.js 16, React 19, Tailwind 4, Vitest, Playwright.
**Spec:** `docs/superpowers/specs/2026-12-14-explore-categories-design.md`

## Global Constraints
- No new dependencies; reduced motion honoured; existing testids keep working; Turkish copy.
- Category colour only as a filled badge with `text-cat-ink` icon — never as icon stroke on surface.

## Review Focus
1. Dark theme: badges stay legible on #1A1A1A surfaces (light fills + ink icon) — screenshot.
2. Deep link `/explore?cat=gaming`: chip is scrolled into view and the right fade reflects real overflow.
3. Counts must not change with search/status filters (they are category totals).

### Task 1: CategoryBadge + rows
- Create `CategoryBadge({ category, size = 20 }: { category: Category; size?: number })` in `src/components/ui/CategoryChip.tsx` (`data-testid="cat-badge-<id>"`, aria-hidden, icon ≈ 0.6×size); replace `CategoryDot` in ExpressionRow (+ sr-only category name), ExpressionPicker, practice target.
- Test (unit `tests/unit/category-badge.test.tsx`): badge has `bg-cat-genz`, contains an svg, size applied.
### Task 2: Explore chips + fade + counts
- Chip: unselected badge(22) + label + count `data-testid="cat-count-<id>"`; selected: `bg-cat-*`, `border-2 border-ink`, ✓ `data-testid="cat-check"` with `anim-check-pop`.
- Fades `data-testid="chip-fade-start|chip-fade-end"` shown only when that side has hidden chips; selected chip `scrollIntoView` on mount.
- e2e (explore.spec): counts = 4 for gen z; ✓ appears/disappears on select/deselect; end fade visible at start, hidden after scrolling to end; `/explore?cat=gaming` → `cat-gaming` in viewport; `row-lowkey` contains a `cat-badge-*`.
### Task 3: Segmented counts
- `SegmentOption` gains `count?: number`, rendered as badge `data-testid="<testId>-count"`; label 13px; Vocab passes counts instead of "(n)"; update vocab e2e to read the count badge.
### Task 4: Verify
- npm test, typecheck, lint, build, full e2e; screenshots light/dark of Explore (default, selected) and Vocab.
