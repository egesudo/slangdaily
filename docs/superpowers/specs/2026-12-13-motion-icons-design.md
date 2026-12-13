# SlangDaily — Motion & Icons Design

Date: 2026-12-13 · Status: approved by owner · Extends `2026-12-13-slangdaily-design.md` §8–9.

## Intent
Make interactions feel professional, modern and responsive: clear feedback on every tap, smooth
screen changes, and a distinctive custom icon set, without making the UI busy or sloppy.
Audience: Turkish B2+ adult learners on phones.

## Decisions (owner)
- Motion feel: **balanced & crisp** (150–300 ms, slight spring on press only, never bouncy loops).
- Technique: **browser-native** — CSS transitions/keyframes + View Transitions API where supported;
  no animation library. Unsupported browsers switch instantly.
- Icons: **Lucide for UI controls + custom brand SVG set**.
- Highlights: **daily goal celebration** and **swipe daily cards**. (Not chosen: haptics, animated progress.)

## Approaches considered
1. Browser-native (chosen): zero bundle cost, good enough for the motion list below.
2. `motion` library: easiest springs/gestures, ~35 KB extra on first load. Rejected for weight.
3. CSS only: no screen-to-screen transitions. Rejected as too limited.

## Motion spec
Tokens: keep `--dur-fast 150ms`, `--dur-base 220ms`, `--dur-slow 320ms`, `--ease-out`, `--ease-in`;
add `--ease-spring: cubic-bezier(0.34, 1.4, 0.64, 1)` (press release / pops only).

- **Buttons:** block buttons keep the shadow-collapse press (§9). Other buttons and chips: `scale(0.97)`
  on `:active`, `--dur-fast`. Hover lift (−1px) only under `@media (hover: hover) and (pointer: fine)`.
  Focus ring appears without motion. Async buttons (practice send, invite save, backup) show an inline
  spinner and keep their width.
- **Favorite:** heart pop 1 → 1.2 → 1 with `--ease-spring`, fill change.
- **Learned:** existing fill + check pop (§9), unchanged.
- **Tab change:** content crossfade + 4px rise, ~200 ms. Active tab pill slides to the new tab.
- **Detail open / back:** slide from right (12–16px + fade) forward, reverse on back. Via View
  Transitions where available; otherwise a CSS enter animation on the new screen.
- **Lists (Explore, Vocab):** first 8 rows stagger in, 30 ms apart, once per screen visit.
- **Loading:** skeleton blocks with a soft shimmer instead of empty space.
- **Swipe daily cards:** horizontal native scroll-snap carousel (follows finger), one card per snap;
  Prev/Next buttons and ←/→ keys call `scrollTo`; counter stays in sync.
- **Daily goal celebration:** when the 5th card of the day is marked learned: overlay with custom
  check badge burst + ~12 small pieces in category colours, ~1.2 s, streak flame updates; once per
  day (persisted), tap/Escape to dismiss, focus returns to where it was.
- **Reduced motion:** no movement, no stagger, no burst pieces; opacity only.

Guardrails (anti-goals): no interaction animation > 400 ms; at most 1–2 moving elements at once;
no layout shift; nothing animates on its own in a loop (except loading spinner/shimmer).

## Icons
- Lucide: consistent sizes 20 (inline/controls) and 24 (tab bar), stroke 2, `aria-hidden` unless alone.
- Custom set (`src/components/icons/`), inline React SVG, 24×24 viewBox, 2.25 stroke, `currentColor`
  ink outline with optional category fill:
  - 8 category icons (everyday, genz, internet, dating, friends, reactions, gaming, sentences),
    shown in category chips and Explore filters.
  - Empty-state illustrations (~96px): empty vocab, no search results, practice start, offline.
  - Streak flame, celebration badge, logo mark next to the "SlangDaily" wordmark.

## Left to the builder
Exact keyframes, which component hosts the route transition wrapper, how View Transitions are
triggered with the App Router, illustration drawings within the style above.
