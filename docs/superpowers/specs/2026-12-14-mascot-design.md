# Mascot "Lemu" — design (Phase 1 of 4: Mascot → Quick Quiz → XP/badges/quests → Decor & swipe)

## Intent
Make SlangDaily feel alive and Gen-Z friendly, turning passive reading into an interaction with a character so that users stay longer and come back. Lemu is a chameleon, because slang is about adapting to context.

## Goals
- An original SVG chameleon, **Lemu**, with 6 moods: idle, happy, cheer, thinking, sleepy, worried.
- Lemu's body tint follows the current category colour (`--cat-*`) and defaults to the brand lime. The tint transitions smoothly.
- Placements:
  - Today greeting strip with a speech bubble, above the carousel.
  - Celebration overlay.
  - Empty states (Explore no results, My Words empty).
  - Practice: thinking while the AI is typing.
  - Progress: reacts to the streak.
- Speech lines are in Turkish with a sprinkle of slang, chosen from progress, time of day and streak state. They refer to the mascot as "Lemu".
- Interaction:
  - Tapping Lemu gives a wiggle and a new line.
  - Five quick taps trigger a colour-cycle easter egg.
  - "Öğrendim" triggers the happy tongue-flick.
- A "Maskotu göster" setting, default on.

## Non-goals and anti-goals
- No new runtime dependencies (no Lottie or Rive).
- No sound or haptics; those belong to Phase 3.
- Lemu must never block content, delay an action, or pop up modally on its own.
- No childish pastel restyle: Lemu keeps the existing vivid/block language (2px ink outline, flat fills).

## Approaches
1. **Hand-built inline SVG with CSS animation (chosen).** Zero dependencies, tintable via CSS variables, theme-aware, tiny.
2. Lottie or Rive: richer motion, but it needs an external design tool and assets, adds 60KB or more of runtime, and makes tinting hard.
3. Sprite or PNG frames: heavy and not tintable.

## Design
- `components/mascot/Lemu.tsx`:
  - Signature: `Lemu({ mood, tint?, size?, onTap? })`.
  - Its SVG parts are grouped so CSS can animate them: body, tail, crest, eye turrets plus pupils, eyelids, mouth, tongue, and extras (zzz, sweat, sparkles).
  - It exposes `data-mood`, and the SVG is `aria-hidden`.
- `lib/mascot.ts`: pure functions `pickMood(state)` and `pickLine(state, seed)`. The state holds: goal done/total, streak, whether the streak is at risk (active yesterday but not today), the hour, the context (today, empty, practice, progress, celebrate), and the last action.
- `components/mascot/MascotBubble.tsx`: Lemu plus a speech bubble. The bubble text is `aria-live="polite"`. The bubble pops in with `--ease-spring`.
- CSS lives in globals.css under the `lemu-*` prefix, using the existing duration and easing tokens:
  - Idle: breathing and blinks on a ~4s loop.
  - Happy: a 600ms tongue flick.
  - Cheer: a jump and a hue cycle.
  - Thinking: eyes look up.
  - Sleepy: closed lids and drifting z's.
  - Worried: a sweat drop and a small shake.
- Reduced motion: static pose; the mood shows through shape only.
- The setting `showMascot` lives in the settings table. When it is off, the greeting strip and the empty-state Lemu fall back to the current UI.

## Checkpoint
Before any integration, render all 6 moods in light and dark and get the owner's approval of the look.

## Testing
- Unit tests for `pickMood` and `pickLine` (deterministic with a seed) and for `Lemu` rendering `data-mood`.
- e2e tests:
  - Today shows Lemu with a bubble.
  - "Öğrendim" turns the mood to happy.
  - Empty Explore search shows sleepy Lemu.
  - A tap changes the line.
  - The setting hides Lemu.
  - Reduced motion produces no animation.

## Left to the builder
Exact line copy (about 30 lines, reviewed by the owner later), exact pixel geometry, and animation timings within the tokens.
