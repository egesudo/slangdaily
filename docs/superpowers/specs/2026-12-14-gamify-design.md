# XP, levels, badges, daily quests, haptics and sound — design (Phase 3 of 4)

## Intent
Give every learning action a visible reward and a reason to come back daily, without nagging.

## Decisions (owner)
- **Daily quests:** 3 quests that rotate daily, from a pool.
- **Placement:**
  - Header level chip.
  - Quest card on Today.
  - Level card and badge grid on Progress.
  - "+N XP" floaters.
  - A level-up or badge toast with Lemu (not modal).
- **Defaults:** haptics on, sound off. Both can be toggled in Settings.
- **Badges:** learning milestones only.

## Design
- **Derived, not stored.** XP, levels, badges and quests are computed purely from existing events, assignments and favorites. Past effort counts, and backups need no change.
- **XP sources:**

  | Source | XP |
  |---|---|
  | First-time learned expression | 10 |
  | Quiz | 5 per correct, +10 for a perfect score |
  | Practice message | 3 (max 10 per day) |
  | All 3 quests of a day | +20 |
- **Levels:**
  - Going from level n to n+1 costs `50 + 25·(n-1)` XP.
  - Titles, in order: Newbie, Vibe Checker, Slang Rookie, Meme Lord, Rizz Apprentice, No-Cap Scholar, Lowkey Legend, Highkey Fluent, Main Character, Slang GOAT. The last title repeats beyond level 10.
- **Quests:** each day is seeded by its date and picks one quest from each group.
  - learn: "3 ifade öğren" or "Günün 5 ifadesini bitir".
  - quiz: "Bir Hızlı Test çöz", "Testte 4/5 yap", "Kusursuz test", or "2 test çöz".
  - other: "1 favori ekle" or "2 pratik mesajı gönder". The practice quest is offered only with an invite code.
- **Badges (12):**
  - first expression
  - 10 expressions
  - 25 expressions
  - the whole library
  - one per category completed (8)

  Badges are based on expressions ever learned, from the learned events.
- **Feedback:**
  - `fx(kind)` drives haptics via `navigator.vibrate` and sound via WebAudio-synthesized tones. There are no audio files.
  - Kinds: learned, correct, wrong, levelup, badge.
  - Settings keys are `haptics` (default on) and `sound` (default off).

## Non-goals
Leaderboards, accounts, streak freezes, spending XP, push notifications.

## Approaches
1. **Derive everything from existing records (chosen).** Retroactive, backup-safe and testable.
2. Store counters as they happen: risks drift, needs migration and backup changes.
3. Server-side gamification: contradicts the device-only data model.
