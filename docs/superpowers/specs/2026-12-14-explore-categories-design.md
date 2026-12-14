# Explore categories — colour badges, counts, scroll hint (short design)

Date: 2026-12-14 · Status: approved by owner · Extends `2026-12-13-motion-icons-design.md`.

**Why:** audit of Explore (375px, light/dark) found the category colour code only half-used (chips
monochrome until selected while rows use tiny 8px dots), 5½ of 8 chips hidden with no scroll hint,
no counts, and selection shown by colour only.

**Approaches:** (1) colour icon badge in every chip — chosen; (2) pale tinted chips — busy with 8
hues; (3) keep neutral — colour code stays broken. Icons are never drawn in the category colour on
white (yellow/lime would be ~1.4:1); colour is always a filled badge with an ink icon.

**Decisions (owner):**
- `CategoryBadge`: round badge filled with the category colour, ink icon (22px in chips, 20px in rows).
- Unselected chip: white chip, badge + label + muted count (`Gen Z 4`). Selected: chip fills with the
  category colour, 2px ink border, ✓ replaces the badge (check-pop, `--dur-base`; reduced motion: no pop).
  Tap again to deselect. **No "Tümü" chip.**
- Horizontal scroll stays; soft fade on the right edge while more chips are hidden (left edge fade
  once scrolled); selected chip scrolls into view when the screen opens with one selected.
- Rows (Explore, Vocab, Practice picker/target): the 8px dot becomes a 20px `CategoryBadge`; the
  category name is announced to screen readers.
- Segmented (Explore status, Vocab lists): label 13px, counts shown as a small badge instead of "(n)".

**Left to the builder:** exact fade width, badge ring, count badge styling within the tokens.
