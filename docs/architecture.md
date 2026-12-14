# SlangDaily — architecture summary

A mobile-first PWA that teaches English slang to Turkish speakers at B2 level and above.
- All learning data stays on the device (IndexedDB).
- The only server call is AI practice.

## Stack
- Framework: Next.js 16 App Router with React 19.
- Styling: Tailwind 4, with design tokens as CSS variables in `src/app/globals.css`.
- Storage: Dexie (IndexedDB) and Zod.
- Offline: a Serwist service worker. The build uses `next build --webpack`.
- AI practice: `@anthropic-ai/sdk` (Haiku). Access needs an invite code, and Upstash enforces rate limits.
- Icons: lucide-react plus our own SVG set (`components/icons`).
- Tests: Vitest with jsdom (`tests/unit`) and Playwright on Mobile Chrome (`tests/e2e`).

## Screen hierarchy (`src/app`)
```
layout.tsx  ─ Providers (store, theme) · Header · RouteTransition(main) · TabBar · DailyGoalCelebration · InstallPrompt
├─ /                Today: GoalRing + DailyCarousel (5 ExpressionCards) + streak
├─ /today/history   Earlier days
├─ /explore         Search + CategoryFilter + StaggerList(ExpressionRow → FlightLink)
├─ /e/[id]          Expression detail (title flight target, StatusToggle, FavoriteButton, ConversationExample)
├─ /vocab           My Words: Segmented (learned / favourites) + list
├─ /practice        AI chat: ModePicker → ExpressionPicker → ChatThread + MessageInput + FeedbackCard
├─ /progress        StatTile + WeekBars + RollingNumber
├─ /settings        Theme, auto-advance, backup/restore, invite code
└─ /api/practice    The only server route (src/practice/*: validate → access → limits → claude)
```
The tab bar has 5 items: Bugün, Keşfet, Kelimeler, Pratik, İlerleme.

## Layers
| Layer | Location | Role |
|---|---|---|
| Content | `src/content/expressions/*.json`, `schema.ts` | 8 categories, each with 4 expressions (32 seed). Zod-validated, static. |
| Store | `src/store/db.ts`, `user-store.ts`, `hooks.ts`, `backup.ts` | Tables: status, favorites, dailyAssignments, events, practiceSessions, settings. Live hooks are `useStatusMap`, `useFavorites`, `useAssignments` and `useEvents`. |
| Domain logic | `src/lib/*` | `daily.ts` picks 5 a day. `stats.ts` computes streaks and totals. `celebrate.ts` decides when to celebrate. `search.ts`, `vocab.ts`, `titleFlight.ts`. |
| UI primitives | `components/ui/*` | Button, IconButton, Chip, CategoryChip/Badge, Segmented, Skeleton, StaggerList, RollingNumber, EmptyState |
| Feature components | `components/learn`, `practice`, `progress`, `shell` | Cards, carousel, celebration, chat, stats, header and tab bar |
| Icons | `components/icons/*` | Svg base, BrandIcons (logo, flame), CategoryIcon, Illustrations (empty states) |

## Design and motion system
- **Style:** vivid and block. Accent is acid green `#C6F432`, ink is `#111`, and borders are 2px with a block shadow.
  - Fonts are Space Grotesk and Inter.
  - Light and dark themes are set through `data-theme`.
  - Categories each have a colour token, `--cat-*`.
- **Motion:**
  - Duration tokens are `--dur-fast/base/slow` (150/220/320ms), with `--ease-out` and `--ease-spring`.
  - Ready-made classes: `.press`, `.pop`, `.stagger-in`, route enter/forward/back, `.anim-*`, skeleton, typing dots, grow-in, roll-in, glow.
  - The title flight uses View Transitions.
  - Everything is covered by a single `prefers-reduced-motion` block.

## Engagement signals already there
- Daily goal of 5 with a goal ring and a celebration overlay.
- Streak (flame plus glow), auto-advance, weekly bars, rolling counters, and practice feedback.
- What is missing: a character or personality, rewards beyond streaks, an active quiz or recall mode, and sound or haptics.
