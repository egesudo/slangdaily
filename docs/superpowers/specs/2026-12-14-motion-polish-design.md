# Motion polish — fill the gaps + optional enrichments (short design)

Date: 2026-12-14 · Status: approved by owner · Extends `2026-12-13-motion-icons-design.md` (same tokens,
guardrails, reduced-motion rules, no new dependencies).

**Why:** the motion audit found spec items never wired (conversation stagger, feedback slide-up),
a dated typing indicator, numbers that change without feedback, and unused keyframes.

**Approaches:** (1) finish the gaps with the existing CSS system — chosen; (2) add a motion library —
rejected (weight, owner chose browser-native); (3) leave as is — the practice chat stays mechanical.

## A. Gaps (owner: do all)
1. Conversation example: bubbles appear in order, 80 ms stagger, 6px slide from their own side + fade,
   `--dur-base`, once per card mount (not on re-render).
2. Practice chat: each new bubble enters (user from right, assistant from left, 6px + fade, 220 ms);
   existing bubbles never re-animate; streamed text does not re-trigger the enter.
3. Typing indicator: three dots rising in sequence (loop allowed — it is a loading indicator), replaces
   the whole-bubble pulse; keeps `data-testid="typing"`, `role="status"`, sr text "Yazıyor…".
4. Feedback card: slides up 8px + fade (`--dur-base`); verdict icon pops once.
5. Number change: "x/5 öğrenildi" counter and header streak number roll (old up/out, new up/in, 220 ms)
   when the value changes; no motion on first render.
6. Remove or use the unused keyframes/classes (`anim-card-enter`, `anim-bubble-in`) — no dead CSS.

## B. Optional enrichments (owner: do all)
1. Auto-advance: after "Öğrendim" on Today, the carousel moves to the next not-yet-last card ~600 ms
   after the ✓ animation; not on the last card; not when un-marking. Setting "Öğrendim'den sonra sonraki
   karta geç" in Ayarlar, key `"autoAdvance"`, **default on (call)**; reduced motion → instant scroll.
2. Progress screen: weekly bars grow from 0 to their height once when the screen opens (≤ 400 ms,
   30 ms stagger); stat numbers do not count up (keeps it calm).
3. Streak flame: when the streak number increases while the app is open, the header flame glows/pops
   once (≤ 400 ms).

Reduced motion: all of the above become opacity-only or instant; the typing dots stay static (●●●).
