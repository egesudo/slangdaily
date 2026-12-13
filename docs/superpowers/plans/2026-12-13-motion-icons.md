# Motion & Icons Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add crisp, professional motion (press feedback, screen transitions, swipe cards, daily celebration) and a custom SVG icon set to SlangDaily without adding dependencies.

**Architecture:** Pure CSS motion tokens/keyframes in `src/app/globals.css` + small client components; View Transitions API only as progressive enhancement. Custom icons are inline React SVG components in `src/components/icons/`. No new npm packages.

**Tech Stack:** Next.js 16 App Router, React 19, Tailwind 4, lucide-react, Vitest + Testing Library, Playwright.

**Spec:** `docs/superpowers/specs/2026-12-13-motion-icons-design.md` (extends `docs/superpowers/specs/2026-12-13-slangdaily-design.md` §8–9)

## Global Constraints

- No new dependencies (no animation library).
- Durations: `--dur-fast 150ms`, `--dur-base 220ms`, `--dur-slow 320ms`; new `--ease-spring: cubic-bezier(0.34, 1.4, 0.64, 1)` for press release / pops only. No interaction animation > 400 ms (celebration total ≈ 1.2 s is the single exception).
- `prefers-reduced-motion: reduce` → no transform/translate/scale motion, no stagger, no burst pieces; opacity only.
- No layout shift: animations use `transform`/`opacity` only; async buttons keep their width.
- At most 1–2 moving elements at once; nothing loops except spinner/shimmer.
- All UI copy Turkish; existing `data-testid`s keep working (existing e2e suite must stay green).
- Icons: Lucide sizes 20 (controls/inline) and 24 (tab bar), stroke 2. Custom icons: 24×24 viewBox, stroke 2.25, `currentColor` outline, `aria-hidden="true"` unless standalone (then `role="img"` + Turkish `aria-label`).
- Tests run: `npm test`, `npm run typecheck`, `npm run lint`, `npm run build`, `PW_CHROMIUM_PATH=/opt/pw-browsers/chromium npm run e2e`.

## Review Focus

1. Reduced-motion users: celebration and route transitions must still show content immediately (Task 3 e2e with `reducedMotion: 'reduce'`).
2. Celebration must not re-appear after reload on the same day, nor fire when the day is already complete on first load (Task 5 e2e).
3. Swipe carousel: dots/counter and Prev/Next stay in sync when the user swipes instead of tapping (Task 5 e2e).
4. Fast double-tap on async buttons (practice send) must not double-submit while the spinner shows (Task 3 unit: `loading` disables the button).
5. Dark theme: custom icons and illustrations stay visible (use `currentColor`/tokens, never hardcoded `#111`) — checked in final screenshots.

---

### Task 1: Custom icon set + category icons + logo mark

**Files:**
- Create: `src/components/icons/CategoryIcon.tsx`, `src/components/icons/BrandIcons.tsx`
- Modify: `src/components/ui/CategoryChip.tsx`, `src/components/shell/Header.tsx`, `src/components/shell/TabBar.tsx` (Lucide size 24 / stroke 2), other Lucide call sites to size 20 / stroke 2 where inconsistent
- Test: `tests/unit/icons.test.tsx`

**Interfaces:**
- Produces: `CategoryIcon({ category, size = 20, className }: { category: Category; size?: number; className?: string })` — one distinct drawing per `CATEGORIES` id; `LogoMark({ size = 28 })`, `StreakFlame({ size = 24, lit = true })`, `CelebrationBadge({ size = 96 })` exported from `BrandIcons.tsx`.

- [ ] **Step 1: Write failing tests** — `tests/unit/icons.test.tsx`: for every id in `CATEGORIES`, rendering `<CategoryIcon category={id} />` yields one `svg` with `aria-hidden="true"` and `viewBox="0 0 24 24"`; the 8 rendered `innerHTML`s are pairwise distinct; `<CategoryChip category="genz" />` contains an `svg`; `LogoMark`, `StreakFlame`, `CelebrationBadge` each render an `svg`.
- [ ] **Step 2: Run** `npx vitest run tests/unit/icons.test.tsx` → FAIL (modules missing).
- [ ] **Step 3: Implement** icons (ink outline via `currentColor`, category fill from `CATEGORY_BG` where used as a filled badge), show `CategoryIcon` (size 16) at the start of `CategoryChip`, `LogoMark` left of the "SlangDaily" wordmark in `Header`.
- [ ] **Step 4: Run** the test → PASS; `npm run typecheck && npm run lint` clean.
- [ ] **Step 5: Commit** `feat: custom icon set and category icons`.

### Task 2: Illustrated empty states

**Files:**
- Create: `src/components/ui/EmptyState.tsx`, `src/components/icons/Illustrations.tsx`
- Modify: `src/app/vocab/page.tsx`, `src/app/explore/page.tsx` (no results), `src/app/today/history/page.tsx`, `src/app/e/[id]/page.tsx` (not found), `src/app/practice/page.tsx` (start/mode picker header), offline message where `WifiOff` is used
- Test: `tests/unit/empty-state.test.tsx`, extend `tests/e2e/explore.spec.ts`

**Interfaces:**
- Consumes: none beyond Task 1 style.
- Produces: `EmptyState({ illustration, title, body?, action? }: { illustration: "vocab" | "search" | "practice" | "offline" | "history"; title: string; body?: string; action?: React.ReactNode })` rendering `data-testid="empty-state"` and `data-illustration={illustration}`; illustrations ~96px, `aria-hidden`.

- [ ] **Step 1: Failing tests** — unit: `EmptyState` renders title text, an `svg`, and `data-illustration="search"`; e2e (explore): typing `zzzzqq` shows `[data-testid=empty-state][data-illustration=search]` containing "Sonuç yok".
- [ ] **Step 2: Run** → FAIL.
- [ ] **Step 3: Implement** and replace the plain empty `<p>`s listed above, keeping their existing Turkish copy as `title`/`body` (keep `today-empty` testid on its section).
- [ ] **Step 4: Run** unit + `npx playwright test tests/e2e/explore.spec.ts tests/e2e/vocab.spec.ts --trace off` → PASS.
- [ ] **Step 5: Commit** `feat: illustrated empty states`.

### Task 3: Motion foundation — buttons, favorite pop, skeletons, list stagger

**Files:**
- Modify: `src/app/globals.css`, `src/components/ui/Button.tsx`, `src/components/ui/IconButton.tsx`, `src/components/ui/Chip.tsx`, `src/components/ui/Segmented.tsx`, `src/components/learn/FavoriteButton.tsx`, `src/components/practice/MessageInput.tsx`, `src/components/practice/InviteCodeForm.tsx`, list renders in `src/app/explore/page.tsx` and `src/app/vocab/page.tsx`
- Create: `src/components/ui/Skeleton.tsx`
- Test: `tests/unit/button.test.tsx`, `tests/e2e/motion.spec.ts`

**Interfaces:**
- Produces: `Button` gains `loading?: boolean` (renders spinner `data-testid="btn-spinner"`, sets `aria-busy="true"` and `disabled`, keeps label in DOM visually hidden-but-sized so width is stable). CSS classes: `.press` (non-block: `:active` scale .97, `--dur-fast`, release with `--ease-spring`; hover lift −1px only under `(hover: hover) and (pointer: fine)`), `.pop` (one-shot 1→1.2→1), `.stagger-in` on a list container (first 8 children fade + 6px rise, 30 ms steps; rest no delay), `.skeleton` (shimmer). `Skeleton({ className })`.

- [ ] **Step 1: Failing tests** — unit: `<Button loading>Gönder</Button>` → button `disabled`, `aria-busy="true"`, contains `btn-spinner`, text "Gönder" still in DOM; clicking it does not call `onClick`. e2e `motion.spec.ts`: (a) with `test.use({ reducedMotion: 'reduce' })`, on `/explore` the first list row's computed `animation-duration` is `≈0` (≤ 0.01s) and is visible; (b) the favorite button gets class `pop` after click and `aria-pressed="true"`.
- [ ] **Step 2: Run** → FAIL.
- [ ] **Step 3: Implement**: tokens + classes in `globals.css` (reduced-motion block removes transform-based keyframes, keeps opacity); apply `.press` to `Button` secondary, `IconButton`, `Chip`, `Segmented` items; `FavoriteButton` adds `pop` on toggle-on; practice send and invite save use `loading`; Explore/Vocab lists get `stagger-in` (only on first render of the screen, not on every keystroke — key the container by screen visit, not by query); Skeletons replace `aria-busy` placeholder divs where lists load from IndexedDB.
- [ ] **Step 4: Run** unit + full e2e → PASS.
- [ ] **Step 5: Commit** `feat: press feedback, loading buttons, skeletons, list stagger`.

### Task 4: Screen transitions + sliding tab indicator

**Files:**
- Create: `src/components/shell/RouteTransition.tsx`
- Modify: `src/app/layout.tsx` (wrap page content), `src/components/shell/TabBar.tsx`, `src/app/globals.css`
- Test: extend `tests/e2e/shell.spec.ts`

**Interfaces:**
- Produces: `RouteTransition({ children })` — client component keyed by `usePathname()`; applies `.route-enter` (opacity 0→1 + 4px rise, ~200 ms) for tab routes and `.route-forward` (12px from right + fade, `--dur-slow`) for `/e/*` and `/today/history`; on browser back (popstate) into a tab route uses `.route-back` (12px from left). Uses `document.startViewTransition` only if present and it does not delay rendering; otherwise CSS classes alone. TabBar renders one indicator element `data-testid="tab-indicator"` with `data-index={activeIndex}` that moves with `transform: translateX(...)` (`--dur-base`, `--ease-out`) instead of per-tab background swap.

- [ ] **Step 1: Failing tests** — shell e2e: on `/` indicator has `data-index="0"`; after clicking the Keşfet tab, URL is `/explore`, indicator `data-index="1"`, and `main` has class `route-enter`; opening an expression detail from Explore gives `main` (or the wrapper) class `route-forward`.
- [ ] **Step 2: Run** → FAIL.
- [ ] **Step 3: Implement** as above; no layout shift (wrapper must not change page height/scroll restore behaviour); reduced motion → opacity only.
- [ ] **Step 4: Run** full e2e → PASS.
- [ ] **Step 5: Commit** `feat: route transitions and sliding tab indicator`.

### Task 5: Swipe daily cards + daily goal celebration

**Files:**
- Create: `src/components/learn/DailyCarousel.tsx`, `src/components/learn/Celebration.tsx`, `src/lib/celebrate.ts`
- Modify: `src/app/page.tsx`, `src/app/globals.css`
- Test: `tests/unit/celebrate.test.ts`, extend `tests/e2e/today.spec.ts`

**Interfaces:**
- Consumes: `store.getSetting/ setSetting` (`src/store/user-store.ts`), `StreakFlame`, `CelebrationBadge` (Task 1).
- Produces: `shouldCelebrate(prevLearned: number, learned: number, total: number, celebratedDate: string | undefined, today: string): boolean` — true only when `learned === total && total > 0 && prevLearned < total && celebratedDate !== today`. Setting key `"celebratedDate"` (value `YYYY-MM-DD` of the assignment date). `DailyCarousel({ items, index, onIndexChange })`: native horizontal scroller (`overflow-x: auto; scroll-snap-type: x mandatory`, one snap child per card, `data-testid="daily-carousel"`), index derived from scroll position (scroll/IntersectionObserver), Prev/Next/dots and ←/→ keys call `scrollTo({ behavior: 'smooth' })` (instant under reduced motion). `Celebration({ onClose })`: `role="dialog"`, `aria-modal`, `data-testid="celebration"`, Turkish title "Bugünkü hedef tamam!", streak count with `StreakFlame`, ~12 confetti pieces in category colours (hidden under reduced motion), closes on tap/Escape/button "Devam", restores focus.

- [ ] **Step 1: Failing tests** — unit `shouldCelebrate`: `(4,5,5,undefined,'2026-12-13')→true`; `(5,5,5,undefined,…)→false` (already complete on load); `(4,5,5,'2026-12-13','2026-12-13')→false`; `(3,4,5,…)→false`; `(0,0,0,…)→false`. e2e today: (a) scrolling the carousel to the 2nd card (`el.scrollTo({left: el.clientWidth})`) makes dot 2 active and Prev enabled; clicking Next moves to card 3; (b) mark all 5 learned → `celebration` visible → press Escape → hidden; reload → not visible.
- [ ] **Step 2: Run** → FAIL.
- [ ] **Step 3: Implement**; keep existing Today testids and the "BUGÜN · x/5 öğrenildi" counter; `ExpressionCard` per slide keeps its enter animation only for the first visible card.
- [ ] **Step 4: Run** unit + full e2e → PASS.
- [ ] **Step 5: Commit** `feat: swipeable daily cards and daily goal celebration`.

### Task 6: Verification

- [ ] Run `npm test`, `npm run typecheck`, `npm run lint`, `npm run build`, full e2e → all green.
- [ ] Screenshots 375×812 light + dark of Today (card + celebration), Explore, Vocab empty, Practice into `docs/screenshots/` (replace existing names, add `celebration-*.png`); check icons visible in dark.
- [ ] Commit `docs: refresh screenshots`.
