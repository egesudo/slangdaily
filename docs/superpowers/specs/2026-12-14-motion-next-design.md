# Motion next — daily goal ring, title flight, leftovers (short design)

Date: 2026-12-14 · Status: approved by owner · Extends `2026-12-13-motion-icons-design.md` and
`2026-12-14-motion-polish-design.md` (same tokens, guardrails, reduced motion, no new dependencies).

**Approaches:** owner picked from a menu (ring, title flight; not flip-quiz, not swipe-to-mark) and
"clean the leftovers" (not lighter press, not content-visibility, not an in-app motion setting).

## 1. Daily goal ring (Today only — call)
- 20px SVG ring left of "BUGÜN · x/5 öğrenildi": track = `--border`, progress = `--accent`,
  stroke-dashoffset transition 320 ms `--ease-out`; drains when un-marking. At 5/5 the ring completes
  and a ✓ appears inside (check-pop). The celebration logic is unchanged.
- `role="img"` + aria-label "Günlük hedef: x/5"; reduced motion → no transition.

## 2. Title flight (forward only — call)
- Tapping an expression row (Explore, Vocab) or the Today card link: the term flies from its spot to
  the detail page title via the View Transitions API (`view-transition-name` on the source term and the
  detail h1, ~300 ms). Only the term is shared; the rest of the page keeps the existing route motion
  (no double animation while the view transition runs).
- Progressive: no `document.startViewTransition` → today's behaviour. Back navigation keeps
  `route-back` (no flight). Reduced motion → no view transition.

## 3. Leftovers (from the motion-icons final review)
- M10 stagger must not replay after an empty state; M13 skeletons announced ("Yükleniyor");
  M14 Lucide sizes unified (20 controls / 24 tab bar); M8 replace the test-only `passive` prop with a
  production-meaningful mechanism (e.g. off-screen slides render without duplicate testids via the
  carousel, or tests target the active slide); M11 CSS tidy (no duplicated rules, grouped by feature).
