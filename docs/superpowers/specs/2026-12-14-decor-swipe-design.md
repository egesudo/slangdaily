# Phase 4 — Decor & swipe (design)

Approved 2026-12-14. Goal: more tactile, Gen-Z feeling Today flow without hurting readability or a11y.

## A. Deck mode (Today)
- Segmented "Liste | Deste" above the cards; setting `todayView` (`"list"` default | `"deck"`).
- Deck = today's not-learned cards, original order; "later" moves a card to the back (session state, no write).
- Swipe right ≥30% width (or fling ≥0.5 px/ms with ≥24px) = learned (`setStatus learned` + `fx("learned")`);
  left = later. Below threshold the card springs back. Stamps "ÖĞRENDİM" / "SONRA" fade in with drag.
- Buttons "Sonra" / "Öğrendim", ArrowLeft/ArrowRight on the deck; `touch-action: pan-y` keeps vertical scroll.
  A drag over 6px suppresses the card-link click. Reduced motion: no fly-out.
- Empty deck: cheer Lemu (if shown) + "Deste bitti!" + back-to-list button. Goal celebration is unchanged.
- In deck the card hides its own status buttons (`actions={false}`).

## B. Category stickers
- `Sticker({category})`: die-cut SVG, 8 designs (fr, no cap, lol, heart rizz, bestie, ?!, gg, quote).
- Top-right of ExpressionCard and the detail header, tilted, "peel-in" animation; `aria-hidden`. Not in lists.

## C. Event bursts (≤1.2s, CSS only, hidden on reduced motion)
- `Burst({variant})`: `goal` (category confetti + streamers, Celebration), `level` (star burst, level toast),
  `perfect` (ribbon rain, quiz result when score === total), `badge` (sparkle, badge toast).

## Decisions left to the builder
Exact sticker art, piece counts and timings within the limits above.
