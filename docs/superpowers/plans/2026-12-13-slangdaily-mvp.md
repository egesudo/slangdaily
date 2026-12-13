# SlangDaily MVP Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the SlangDaily mobile-first PWA MVP: daily expressions, library, personal vocabulary, progress, and AI practice with Claude Haiku behind invite codes.

**Architecture:** One Next.js App Router app. Expression content is typed JSON in the repo (Zod-validated). User data lives in IndexedDB (Dexie) behind a `UserStore` interface; every screen reads it through live queries so Today, My Words and Progress always agree. Pure functions (daily pick, lists, stats, search) carry the logic and are unit-tested. One server route calls Claude, guarded by an `AccessPolicy` (invite codes) and Redis counters.

**Tech Stack:** Next.js 16 (App Router, TypeScript), React 19, Tailwind CSS 4, Dexie 4 + dexie-react-hooks, Zod 4, @anthropic-ai/sdk, @upstash/redis, @serwist/next, lucide-react, Vitest + fake-indexeddb + jsdom, Playwright. Node 22.

**Spec:** `docs/superpowers/specs/2026-12-13-slangdaily-design.md` (design) and `docs/project-definition.md` (owner's requirements). Read both before starting any task.

## Global Constraints

- UI text in Turkish; expressions, explanations and dialogues in English; Turkish meanings in Turkish.
- Fonts: Space Grotesk 600/700 (headings, expression terms), Inter 400/500/600 (everything else), via `next/font/google` with subsets `["latin", "latin-ext"]`.
- Colors only through CSS variables from design §8.2; no raw hex in components. Acid `#C6F432` is never text on a light background; use `--accent-text` (`#4D7A00` light / `#C6F432` dark).
- Category fills (always `#111111` text): everyday `#C6F432`, genz `#FF7AC6`, internet `#7AB8FF`, dating `#FF9F5A`, friends `#FFD84D`, reactions `#B79CFF`, gaming `#5FE3D0`, sentences `#D4D4CF`.
- Block style: primary cards/buttons `2px` ink border + `4px 4px 0` ink shadow (dark theme shadow `#000000`); radius 14px cards, 12px buttons, pill chips. Max 1–2 shadowed elements per screen.
- Type scale (px size / line-height): display 36/1.1, h1 28/1.15, h2 22/1.2, body-lg 18/1.5, body 16/1.5, small 14/1.45, micro 12/1.4 uppercase. Inputs ≥ 16px.
- Spacing scale 4, 8, 12, 16, 24, 32, 48; side padding 16px; content max-width 560px; touch targets ≥ 44×44px; safe-area insets respected.
- Motion tokens: `--dur-fast` 150ms, `--dur-base` 220ms, `--dur-slow` 320ms, `--ease-out` `cubic-bezier(0.2,0.8,0.2,1)`, `--ease-in` `cubic-bezier(0.4,0,1,1)`. CSS only, no animation library. Under `prefers-reduced-motion: reduce`: opacity only, no movement, no stagger.
- Icons: lucide-react only; never emoji as icons; icon-only buttons have `aria-label`.
- Status and favorite are independent everywhere.
- No statistic is stored pre-aggregated or hardcoded; all are derived from stored status/events.
- Claude: model `"claude-haiku-5-5"`, `output_config.effort: "low"`, `thinking: { type: "disabled" }`, `max_tokens: 1024`, top-level `cache_control: { type: "ephemeral" }`. System prompt > 512 tokens and identical for every request.
- Practice limits: user message ≤ 500 chars; ≤ 20 user turns per session; `CODE_DAILY_LIMIT` default 50; `GLOBAL_DAILY_LIMIT` default 1000; server counters keyed by UTC date, expire after 48h.
- Server env: `ANTHROPIC_API_KEY`, `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`, `INVITE_CODES` (comma list), `ACCESS_MODE` (`invite`; `public` not built in MVP), `CODE_DAILY_LIMIT`, `GLOBAL_DAILY_LIMIT`.
- Local dates are `YYYY-MM-DD` strings in the device's time zone (`localDateKey`).
- Every element an e2e test touches gets a `data-testid` as named in the tasks.

## Review Focus

1. **Midnight rollover while the app stays open** → Today switches to a new assignment the next time the tab becomes visible; no stale "today". Test in Task 6.
2. **Turkish casing in search** (`"LIT"` lowercased with the `tr` locale becomes `"lıt"`) → searching `LIT`, `lit`, `İt'S GİVİNG` or `anlami` (without `ı`) still finds the expression. Test in Task 7.
3. **Library running out** (fewer than 5 fresh items, or everything learned) → `pickDaily` returns what exists without duplicates or crashes; Today shows an "all learned" empty state. Test in Task 4.
4. **A bad backup file** (wrong JSON, other app's file, newer version) → import is rejected with a Turkish message and existing data is untouched. Test in Task 12.
5. **Practice failures** (429 limit, network drop mid-stream, malformed model output, refusal) → the user's message stays, a Turkish message explains, a retry is possible; nothing crashes. Tests in Tasks 10 and 11.

---

## File Structure

```
src/
  app/
    layout.tsx               root layout: fonts, theme init script, StoreProvider, TabBar
    globals.css              tokens (light/dark), Tailwind @theme mapping, motion, base styles
    page.tsx                 Bugün (Today)
    today/history/page.tsx   previous days
    e/[id]/page.tsx          expression detail
    explore/page.tsx         Keşfet
    vocab/page.tsx           Kelimelerim
    progress/page.tsx        İlerleme
    practice/page.tsx        Pratik
    settings/page.tsx        Ayarlar
    manifest.ts              web app manifest
    sw.ts                    Serwist service worker
    api/practice/route.ts    thin wrapper over practice/handler
  content/
    schema.ts                Zod schema, categories, labels
    expressions/<category>.json   one file per category
    index.ts                 content accessors
  lib/
    dates.ts  theme.ts  daily.ts  vocab.ts  stats.ts  search.ts  persist.ts  install.ts
  store/
    db.ts                    Dexie database
    user-store.ts            UserStore interface + DexieUserStore
    provider.tsx             React context
    hooks.ts                 live-query hooks
    backup.ts                export/parse backup
  practice/
    types.ts  validate.ts  prompt.ts  access.ts  limits.ts  claude.ts  handler.ts  targets.ts  client.ts
  components/
    ui/        Button, Chip, CategoryChip, WarningBadge, IconButton
    learn/     ExpressionCard, ConversationExample, StatusToggle, FavoriteButton, ExpressionRow
    shell/     TabBar, Header
    progress/  StatTile, WeekBars
    practice/  ModePicker, ChatThread, MessageInput, FeedbackCard, ExpressionPicker, InviteCodeForm
    InstallPrompt.tsx
tests/
  unit/      *.test.ts(x)   (Vitest)
  e2e/       *.spec.ts      (Playwright)
```

---

### Task 1: Project scaffold, design tokens, theme and app shell

**Files:**
- Create: `package.json`, `tsconfig.json`, `next.config.ts`, `postcss.config.mjs`, `vitest.config.ts`, `playwright.config.ts`, `.gitignore`, `.env.example`
- Create: `src/app/layout.tsx`, `src/app/globals.css`, `src/lib/theme.ts`, `src/components/shell/TabBar.tsx`, `src/components/shell/Header.tsx`
- Create placeholder pages: `src/app/page.tsx`, `explore/`, `vocab/`, `practice/`, `progress/`, `settings/`
- Test: `tests/unit/theme.test.ts`, `tests/e2e/shell.spec.ts`

**Interfaces:**
- Produces: `type ThemePref = "system" | "light" | "dark"`; `resolveTheme(pref: ThemePref, systemPrefersDark: boolean): "light" | "dark"`; `THEME_STORAGE_KEY = "sd-theme"`; `THEME_INIT_SCRIPT: string` (inline script that sets `document.documentElement.dataset.theme` before paint from localStorage + `matchMedia`); `applyTheme(pref: ThemePref): void`.
- Produces: CSS variables from design §8.2 under `:root[data-theme="light"]` and `:root[data-theme="dark"]`, plus spacing/type/motion tokens from Global Constraints, mapped into Tailwind via `@theme`.
- Produces: `<TabBar />` with 5 links in order: Bugün `/` (icon `Sun`), Keşfet `/explore` (`Search`), Kelimelerim `/vocab` (`BookMarked`), Pratik `/practice` (`MessagesSquare`), İlerleme `/progress` (`BarChart3`); `data-testid="tab-<route-name>"` (`tab-today`, `tab-explore`, `tab-vocab`, `tab-practice`, `tab-progress`); active tab gets `aria-current="page"` and acid fill.

- [ ] **Step 1:** Scaffold with `npx create-next-app@16 . --ts --tailwind --app --src-dir --eslint --no-import-alias --use-npm`, then add dev deps `vitest jsdom fake-indexeddb @testing-library/react @playwright/test` and deps `lucide-react zod dexie dexie-react-hooks`. Scripts: `test` = `vitest run`, `e2e` = `playwright test --trace off`, `build`, `start`, `typecheck` = `tsc --noEmit`. Playwright `webServer`: `npm run build && npm run start -- -p 3100`, baseURL `http://localhost:3100`, project `Mobile Chrome` (Pixel 7).
- [ ] **Step 2: Write failing test** `tests/unit/theme.test.ts`:
```ts
expect(resolveTheme("system", true)).toBe("dark");
expect(resolveTheme("system", false)).toBe("light");
expect(resolveTheme("light", true)).toBe("light");
expect(resolveTheme("dark", false)).toBe("dark");
```
- [ ] **Step 3:** Run `npx vitest run tests/unit/theme.test.ts` → FAIL (module not found).
- [ ] **Step 4:** Implement `src/lib/theme.ts`; tokens in `globals.css`; `layout.tsx` loads both fonts as CSS variables `--font-display` / `--font-body`, injects `THEME_INIT_SCRIPT` in `<head>`, sets `lang="tr"`, wraps content in a 560px centered column with bottom padding for the tab bar + safe area; `Header` shows the wordmark "SlangDaily" (Space Grotesk 700) and a settings link (`aria-label="Ayarlar"`, icon `Settings`).
- [ ] **Step 5: Write e2e** `tests/e2e/shell.spec.ts`: visiting `/` shows 5 tabs; clicking each tab changes URL and sets `aria-current="page"` on it; `<html>` has `data-theme` of `light` or `dark` on first load; with `colorScheme: "dark"` emulation it is `dark`.
- [ ] **Step 6:** Run `npm test && npm run e2e` → all PASS.
- [ ] **Step 7:** Commit `feat: scaffold app shell, tokens and theme`.

---

### Task 2: Content schema, seed content and accessors

**Files:**
- Create: `src/content/schema.ts`, `src/content/index.ts`, `src/content/expressions/{everyday,genz,internet,dating,friends,reactions,gaming,sentences}.json`
- Test: `tests/unit/content.test.ts`

**Interfaces:**
- Produces: `CATEGORIES = ["everyday","genz","internet","dating","friends","reactions","gaming","sentences"] as const`; `type Category`; `CATEGORY_LABELS_TR: Record<Category,string>` = Günlük Argo, Gen Z, Sosyal Medya & İnternet, Flört & İlişkiler, Arkadaşlık & Sosyal Hayat, Tepkiler & Duygular, Oyun & Online Kültür, Doğal Cümle Yapıları.
- Produces: `ExpressionSchema` (Zod) matching design §11.1 exactly (field names, enums: `register`, `status`, `tones`, `warnings` ∈ `informal | offensive | region-specific | outdated | context-dependent`); `type Expression`.
- Produces: `getAllExpressions(): Expression[]` (stable order: category order, then file order), `getExpression(id: string): Expression | undefined`, `getExpressions(ids: string[]): Expression[]` (skips unknown ids), `TONE_LABELS_TR`, `WARNING_LABELS_TR`.

- [ ] **Step 1: Write failing test** `tests/unit/content.test.ts`:
  - every item parses with `ExpressionSchema`;
  - ids are unique and match `/^[a-z0-9-]+$/`;
  - every `relatedIds` entry resolves and is not the item's own id;
  - each category has ≥ 4 items; total ≥ 32;
  - every item has ≥ 1 example with ≥ 2 lines, speakers include both `A` and `B`, and at least one line contains the term (case-insensitive);
  - `getExpressions(["lowkey","does-not-exist"])` returns 1 item.
- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3:** Implement schema and accessors; write the seed draft, 4 per category:
  everyday: `lowkey`, `highkey`, `no-cap`, `bet` · genz: `slay`, `its-giving`, `main-character-energy`, `delulu` · internet: `ratio`, `touch-grass`, `fomo`, `iykyk` · dating: `situationship`, `ghosting`, `the-ick`, `rizz` · friends: `bestie`, `third-wheel`, `hang-out`, `catch-up` · reactions: `im-dead`, `i-cant-even`, `cringe`, `mid` · gaming: `gg`, `nerf`, `noob`, `carry` · sentences: `im-down`, `its-not-that-deep`, `ill-pass`, `fair-enough`.
  Each with accurate Turkish meaning, plain English explanation, honest `status` (e.g. `noob` → `declining`), warnings where they apply (e.g. `ratio` → `context-dependent`), natural two-person dialogues, 1–3 `relatedIds`, `sources` where verifiable. Create `docs/content-review.md` listing the 32 ids, each with an empty checkbox, for the owner's review (the schema has no review flag).
- [ ] **Step 4:** Run `npm test` → PASS.
- [ ] **Step 5:** Commit `feat: content schema and 32-item seed draft`.

---

### Task 3: Local database and UserStore

**Files:**
- Create: `src/store/db.ts`, `src/store/user-store.ts`, `src/store/provider.tsx`, `src/store/hooks.ts`, `src/lib/dates.ts`, `src/practice/types.ts` (types only)
- Test: `tests/unit/user-store.test.ts` (uses `fake-indexeddb/auto`)

**Interfaces:**
- Produces types: `StatusState = "learned" | "not_learned"`; `StatusRecord { expressionId; state; updatedAt: number }`; `DailyAssignment { date: string; expressionIds: string[]; createdAt: number }`; `EventType = "learned" | "unlearned" | "practice_message" | "practice_session"`; `UserEvent { id?: number; type: EventType; expressionId?: string; at: number; date: string }`; `PracticeSession { id: string; mode: PracticeMode; expressionId?: string; messages: ChatMessage[]; feedback: (Feedback | null)[]; createdAt: number; endedAt?: number }` (`PracticeMode`, `ChatMessage`, `Feedback` imported from `src/practice/types.ts`, created here with just these types).
- Produces: `localDateKey(d: Date): string` in `src/lib/dates.ts` (created here; Task 4 extends the file).
- Produces: `createDb(name = "slangdaily"): SlangDB` with tables `status (&expressionId)`, `favorites (&expressionId, addedAt)`, `dailyAssignments (&date)`, `events (++id, type, date, expressionId)`, `practiceSessions (&id, createdAt, endedAt)`, `settings (&key)`.
- Produces `interface UserStore`:
  - `getStatusMap(): Promise<Map<string, StatusState>>`; `setStatus(id: string, state: StatusState, now?: Date): Promise<void>` (writes the record and a `learned`/`unlearned` event; no event if state is unchanged)
  - `getFavorites(): Promise<Set<string>>`; `toggleFavorite(id: string): Promise<boolean>` (returns new state)
  - `getAssignment(date): Promise<DailyAssignment | undefined>`; `saveAssignment(date, ids, now?)`; `listAssignments(): Promise<DailyAssignment[]>` (newest first)
  - `addEvent(e: Omit<UserEvent,"id">)`; `listEvents(fromDate?: string): Promise<UserEvent[]>`
  - `getActiveSession(): Promise<PracticeSession | undefined>` (latest without `endedAt`); `saveSession(s)`; `endActiveSession(now?)` (sets `endedAt`, clears `messages`/`feedback` to `[]`, writes a `practice_session` event)
  - `getSetting<T>(key: string): Promise<T | undefined>`; `setSetting(key, value)`
  - `exportAll(): Promise<BackupData>`; `replaceAll(data: BackupData): Promise<void>` (one transaction); `clearAll()`
  - `BackupData { status: StatusRecord[]; favorites: {expressionId; addedAt}[]; dailyAssignments: DailyAssignment[]; events: UserEvent[]; practiceSessions: PracticeSession[]; settings: {key; value}[] }`
- Produces: `DexieUserStore implements UserStore`; `<StoreProvider>` + `useUserStore()`; live hooks `useStatusMap()`, `useFavorites()`, `useAssignments()`, `useEvents()` (each returns `undefined` while loading).

- [ ] **Step 1: Write failing tests:**
  - `setStatus("lowkey","learned")` → map has `learned`; events contain one `learned` with `date` = `localDateKey(now)`.
  - setting the same state twice writes one event.
  - `toggleFavorite` twice → `false`; favoriting does not change status and vice versa.
  - `saveAssignment` then `getAssignment` round-trips; `listAssignments` is newest first.
  - `endActiveSession` keeps the session row with empty `messages` and writes a `practice_session` event.
  - `exportAll` → `clearAll` → `replaceAll` restores identical data.
- [ ] **Step 2:** Run → FAIL. **Step 3:** Implement. **Step 4:** Run → PASS.
- [ ] **Step 5:** Commit `feat: local user store on IndexedDB`.

---

### Task 4: Dates and daily selection

**Files:**
- Modify: `src/lib/dates.ts`; Create: `src/lib/daily.ts`
- Test: `tests/unit/dates.test.ts`, `tests/unit/daily.test.ts`

**Interfaces:**
- Consumes: `localDateKey` (Task 3).
- Produces: `addDays(key: string, n: number): string`; `lastNDays(today: string, n: number): string[]` (oldest first, includes today).
- Produces: `DAILY_COUNT = 5`; `pickDaily(input: { content: Expression[]; statusMap: Map<string, StatusState>; assignments: DailyAssignment[]; date: string; count?: number }): string[]`.

Algorithm (design §12, not determined by the signature):
```
fresh  = content where id never in any assignment and status != learned
order fresh: status "current" first, then "declining", then "dated"; within each,
             deterministic shuffle seeded by `date` (e.g. mulberry32(hash(date)))
pick round-robin over CATEGORIES from `fresh` until `count` or exhausted,
     alternating difficulty when a category has several candidates
if picked < count: fill with not-learned ids from past assignments, oldest assignment first,
     excluding ids already picked
never return duplicates; may return fewer than count (or [])
```

- [ ] **Step 1: Write failing tests:**
  - `localDateKey(new Date(2026, 0, 5, 23, 59))` → `"2026-01-05"`; `addDays("2026-02-28", 1)` → `"2026-03-01"`; `lastNDays("2026-12-13", 7)[0]` → `"2026-12-07"`.
  - with the seed content and empty state: returns 5 unique ids from 5 different categories.
  - same input → same output (stable across reloads); different `date` → different output.
  - excludes ids in earlier assignments and learned ids.
  - with 2 fresh items and 3 not-learned past items → 2 fresh + 3 oldest not-learned.
  - **Review Focus 3:** all items learned → `[]`; only 3 candidates total → 3, no duplicates.
- [ ] **Step 2:** FAIL. **Step 3:** Implement. **Step 4:** PASS.
- [ ] **Step 5:** Commit `feat: daily selection`.

---

### Task 5: Vocabulary lists and progress statistics

**Files:**
- Create: `src/lib/vocab.ts`, `src/lib/stats.ts`
- Test: `tests/unit/vocab.test.ts`, `tests/unit/stats.test.ts`

**Interfaces:**
- Produces: `deriveVocabLists(input: { contentIds: Set<string>; statusMap: Map<string, StatusState>; assignments: DailyAssignment[]; today: string }): { learned: string[]; notLearned: string[] }` — learned = status `learned`; notLearned = status `not_learned` **or** assigned on a date before `today` without a `learned` status; both filtered to `contentIds` (orphan ids ignored), both in content order.
- Produces: `computeStreak(activeDates: Set<string>, today: string): number` — consecutive days ending today if today is active, else ending yesterday; 0 if neither.
- Produces: `computeStats(input: { contentIds: Set<string>; statusMap; assignments; events: UserEvent[]; today: string }): Stats` where
  `Stats { learnedTotal: number; notLearnedTotal: number; streak: number; week: { date: string; learned: number; practice: number }[]; thisWeekLearned: number; lastWeekLearned: number; practiceSessions: number; practiceMessages: number }`;
  `week` = `lastNDays(today, 7)`; a day's `learned` = distinct ids with a `learned` event that date; `practice` = `practice_message` events that date; active day = any `learned` or `practice_message` event; this/last week = last 7 days vs the 7 before.

- [ ] **Step 1: Write failing tests:** notLearned includes a past-assigned unmarked id but not today's unmarked id; orphan id with status `learned` is not counted; streak cases: active today+yesterday → 2, active only yesterday → 1, active 2 days ago only → 0; learning the same id twice in a day counts once; `week` has 7 entries ending today.
- [ ] **Step 2:** FAIL. **Step 3:** Implement. **Step 4:** PASS.
- [ ] **Step 5:** Commit `feat: vocabulary lists and stats`.

---

### Task 6: Learning UI — Today, expression detail, history

**Files:**
- Create: `src/components/ui/{Button,Chip,CategoryChip,WarningBadge,IconButton}.tsx`, `src/components/learn/{ExpressionCard,ConversationExample,StatusToggle,FavoriteButton,ExpressionRow}.tsx`, `src/lib/useToday.ts`
- Modify: `src/app/page.tsx`; create `src/app/e/[id]/page.tsx`, `src/app/today/history/page.tsx`
- Test: `tests/e2e/today.spec.ts`

**Interfaces:**
- Consumes: `pickDaily`, `localDateKey`, store hooks, content accessors.
- Produces: `useToday(): string` — returns `localDateKey(new Date())` and re-evaluates on `visibilitychange` and `focus`.
- Produces: `useTodayAssignment(): { date: string; ids: string[] } | undefined` — reads today's assignment, or computes `pickDaily` and saves it once (guard against double save in React strict mode).
- Produces components (props): `StatusToggle({ expressionId })` (two buttons "Öğrendim" / "Henüz", `data-testid="mark-learned"` / `"mark-not-learned"`, `aria-pressed`), `FavoriteButton({ expressionId })` (`data-testid="favorite"`, `aria-label` "Favorilere ekle"/"Favorilerden çıkar"), `ExpressionCard({ expression, index, total })`, `ConversationExample({ example, animate })`, `ExpressionRow({ expression })` (links to `/e/[id]`, shows term, Turkish meaning, category dot, learned-status icon, a "Platforma özgü" tag when `register === "platform-specific"` and an "Eskiyor"/"Eski" tag when `status` is `declining`/`dated` — spec 4.2; `data-testid="row-<id>"`), `CategoryChip({ category })`, `WarningBadge({ warning })`.

Screen rules: Today shows eyebrow `BUGÜN · {learnedToday}/{total} öğrenildi`, one card at a time with prev/next buttons and dots (`data-testid="next-card"`), swipe optional; card links to detail; link "Önceki günler" to history; empty state when assignment is `[]`: "Tebrikler, kütüphanedeki her şeyi öğrendin!" with a link to Explore. Detail page shows every field of design §10 "Expression detail", related expressions as `ExpressionRow`s, and a "Bununla pratik yap" link to `/practice?mode=expression&id=<id>`. Unknown id → "Bu ifade bulunamadı" + link home. Motion per design §9 (press, learned check pop, card enter, bubble stagger).

- [ ] **Step 1: Write e2e** `tests/e2e/today.spec.ts`:
  - Today shows a card with a term and `BUGÜN · 0/5`; `next-card` moves to card 2.
  - `mark-learned` → eyebrow shows `1/5`; reload → still `1/5` and same first term.
  - clicking the card opens `/e/<id>`; `favorite` toggles `aria-pressed`; back button returns to `/`.
  - `/e/does-not-exist` shows "Bu ifade bulunamadı".
  - **Review Focus 1:** with Playwright clock (`page.clock.install({ time: 2026-12-13T23:59 local })`), load Today, record the first term, advance clock past midnight, dispatch `visibilitychange` → first term changes and history lists 2026-12-13.
- [ ] **Step 2:** `npm run e2e -- today` → FAIL.
- [ ] **Step 3:** Implement components and pages.
- [ ] **Step 4:** `npm run e2e -- today` → PASS; `npm run typecheck` clean.
- [ ] **Step 5:** Commit `feat: today, detail and history screens`.

---

### Task 7: Explore — search and filters

**Files:**
- Create: `src/lib/search.ts`; modify `src/app/explore/page.tsx`
- Test: `tests/unit/search.test.ts`, `tests/e2e/explore.spec.ts`

**Interfaces:**
- Produces: `normalizeForSearch(s: string): string` — map `İ I ı → i`, `ş→s ğ→g ç→c ö→o ü→u` (both cases), strip remaining combining marks (NFD), lowercase with the root locale (not `tr`), collapse whitespace, drop apostrophes.
- Produces: `type StatusFilter = "all" | "learned" | "not_learned" | "favorites"`; `searchExpressions(items: Expression[], query: string, filter: { category?: Category; status: StatusFilter }, ctx: { learned: Set<string>; notLearned: Set<string>; favorites: Set<string> }): Expression[]` — empty query returns all filtered items in content order; otherwise rank: term starts with query > term contains > `keywords` contain > `meaningTr`/`explanationEn` contain; ties keep content order.

Screen: search input (`data-testid="search"`, `inputMode="search"`, placeholder "İfade, anlam veya kelime ara"), horizontal category chips (`data-testid="cat-<category>"`, toggle), status segmented control (Hepsi / Öğrendim / Öğrenmedim / Favoriler), result count, `ExpressionRow` list, empty state "Sonuç yok". Filters and query persist in the URL search params so back navigation restores them.

- [ ] **Step 1: Write failing unit tests (Review Focus 2):** `normalizeForSearch("İT'S GİVİNG")` → `"its giving"`; `normalizeForSearch("LIT")` → `"lit"`; searching `"anlami"` matches a `meaningTr` containing `"anlamı"`; `"GHOST"` ranks `ghosting` first; category + `learned` filter combine (AND).
- [ ] **Step 2:** FAIL. **Step 3:** Implement `search.ts`. **Step 4:** PASS.
- [ ] **Step 5: Write e2e:** typing `situation` shows `row-situationship`; `cat-gaming` shows only gaming rows; mark an item learned in detail, back to Explore with "Öğrendim" filter shows it; reload keeps query from URL.
- [ ] **Step 6:** Implement page; run e2e → PASS.
- [ ] **Step 7:** Commit `feat: explore with turkish-aware search`.

---

### Task 8: My Words (Kelimelerim)

**Files:**
- Modify: `src/app/vocab/page.tsx`
- Test: `tests/e2e/vocab.spec.ts`

**Interfaces:**
- Consumes: `deriveVocabLists`, `useFavorites`, `ExpressionRow`, `StatusToggle`, `FavoriteButton`.

Screen: segmented control Öğrendim / Öğrenmedim / Favoriler (`data-testid="seg-learned" | "seg-not-learned" | "seg-favorites"`), counts in each label, rows with inline `StatusToggle` (compact) and `FavoriteButton`. Empty states: Öğrendim → "Henüz öğrendiğin ifade yok. Bugün'den başla."; Öğrenmedim → "Burada 'Henüz' dediğin ve geçmiş günlerde atladığın ifadeler görünür."; Favoriler → "Kalp simgesine dokunarak favori ekleyebilirsin."

- [ ] **Step 1: Write e2e:** mark learned on Today → appears under Öğrendim; switch it to "Henüz" inline → moves to Öğrenmedim; favorite it → appears under Favoriler while still in Öğrenmedim (independence).
- [ ] **Step 2:** FAIL. **Step 3:** Implement. **Step 4:** PASS.
- [ ] **Step 5:** Commit `feat: my words screen`.

---

### Task 9: Progress (İlerleme)

**Files:**
- Create: `src/components/progress/{StatTile,WeekBars}.tsx`; modify `src/app/progress/page.tsx`
- Test: `tests/e2e/progress.spec.ts`

**Interfaces:**
- Consumes: `computeStats`.
- Produces: `StatTile({ label, value, testId })`; `WeekBars({ week })` — inline SVG, 7 bars of `learned` with day initials (Pzt…Paz), practice count as a small dot row, `role="img"` + `aria-label` summarising the week, plus a visually hidden table of values.

Screen: tiles Öğrenilen (`stat-learned`), Öğrenilmeyen (`stat-not-learned`), Seri (`stat-streak`, "gün"), Pratik mesajı (`stat-practice`); WeekBars; line "Bu hafta {n} · geçen hafta {m}".

- [ ] **Step 1: Write e2e:** fresh profile shows `0` in every tile; mark 2 learned on Today → `stat-learned` = 2, `stat-streak` = 1; unmark one → `stat-learned` = 1.
- [ ] **Step 2:** FAIL. **Step 3:** Implement. **Step 4:** PASS.
- [ ] **Step 5:** Commit `feat: progress screen`.

---

### Task 10: Practice server — validation, prompt, access, limits, Claude

**Files:**
- Modify: `src/practice/types.ts` (add schemas and constants)
- Create: `src/practice/{validate,prompt,access,limits,claude,handler}.ts`, `src/app/api/practice/route.ts`
- Test: `tests/unit/practice-validate.test.ts`, `tests/unit/practice-handler.test.ts`, `tests/unit/limits.test.ts`

**Interfaces:**
- Produces (`types.ts`): `PracticeMode = "free" | "expression" | "challenge"`; `ChatMessage { role: "user" | "assistant"; content: string }`; `PracticeRequest { mode; expressionId?: string; messages: ChatMessage[] }`; `FeedbackSchema` (Zod) `{ verdict: "natural" | "understandable" | "incorrect"; whatWorked: string | null; issue: string | null; moreNatural: string | null; explanationTr: string }`; `StructuredReplySchema { reply: string; feedback: Feedback | null }`; `type Feedback`, `type StructuredReply`; `MAX_MESSAGE_CHARS = 500`, `MAX_USER_TURNS = 20`.
- Produces: `validatePracticeRequest(body: unknown): { ok: true; value: PracticeRequest } | { ok: false; error: string }` — mode valid; `expressionId` required for `expression` and `challenge` and must resolve via `getExpression`; messages non-empty, alternate starting with `user`, end with `user`; each user message trimmed 1–500 chars; user turns ≤ 20.
- Produces: `SYSTEM_PROMPT: string` (> 512 tokens: persona, rules from design §13.3, mode rules, feedback rubric, "always fill explanationTr in Turkish", reply ≤ 3 sentences); `buildMessages(req: PracticeRequest): Anthropic.MessageParam[]` — prefixes the **first** user message with a block `Mode: <mode>` and, when there is a target, `Target expression: <term> — <explanationEn>. Usage: <usageContext>`. The system prompt never contains per-request data.
- Produces: `interface AccessPolicy { identify(req: Request): Promise<{ ok: true; key: string } | { ok: false; status: 401 | 403; messageTr: string }> }`; `createInviteAccessPolicy(codes: string[]): AccessPolicy` — header `x-invite-code`, case-insensitive trimmed match; key `code:<first 16 hex of sha256(code)>`; missing → 401 "Davet kodu gerekli", wrong → 403 "Davet kodu geçersiz".
- Produces: `interface CounterStore { incr(key: string, ttlSeconds: number): Promise<number> }`; `createMemoryCounterStore()`; `createUpstashCounterStore(redis: Redis)` (`INCR` then `EXPIRE` only when result is 1); `consumeQuota(store, key, dateKeyUtc, limits: { perKey: number; global: number }): Promise<{ ok: true; remaining: number } | { ok: false; reason: "key" | "global" }>` — increments `q:<date>:<key>` and `q:<date>:global` (TTL 172800); over either limit → not ok.
- Produces: `interface PracticeModel { streamReply(messages: Anthropic.MessageParam[]): { textStream: AsyncIterable<string>; done: Promise<{ refused: boolean }> }; structuredReply(messages: Anthropic.MessageParam[]): Promise<{ value: StructuredReply | null; refused: boolean }> }`; `createClaudeModel(client: Anthropic): PracticeModel` — request params from Global Constraints; `streamReply` uses `client.messages.stream(...)` and yields `text` deltas; `structuredReply` uses `client.messages.parse({ ..., output_config: { effort: "low", format: zodOutputFormat(StructuredReplySchema) } })`; `refused` = `stop_reason === "refusal"`.
- Produces: `handlePractice(req: Request, deps: { model: PracticeModel; access: AccessPolicy; counters: CounterStore; limits: { perKey: number; global: number }; now: () => Date }): Promise<Response>`:
  - access fail → status + `{ errorTr }`; invalid body → 400 `{ errorTr: "Mesaj geçersiz." }`; quota fail → 429 `{ errorTr: "Bugünkü pratik hakkın doldu, yarın tekrar gel." }` (global: "Bugün uygulamanın pratik kotası doldu, yarın tekrar dene.");
  - `free` → `200 text/plain; charset=utf-8` streamed; on refusal append `\n\n(Bu konuda yardımcı olamıyorum, başka bir şey deneyelim.)`; header `x-remaining`;
  - `expression` / `challenge` → `200 application/json` `StructuredReply`; `value === null` → 502 `{ errorTr: "Yanıt okunamadı, tekrar dener misin?" }`; refusal → 200 `{ reply: "Bu konuda yardımcı olamıyorum, başka bir cümle deneyelim.", feedback: null }`;
  - `Anthropic.APIError` → 503 `{ errorTr: "Şu an bağlanamadım, birazdan tekrar dene." }`.
- `route.ts`: `export const runtime = "nodejs"`; builds deps from env once per module; `POST = (req) => handlePractice(req, deps)`.

- [ ] **Step 1: Write failing tests** (fake `PracticeModel`, memory counters):
  - validation: 501-char message rejected; 21 user turns rejected; `expression` without id rejected; unknown id rejected; ends with assistant rejected.
  - `buildMessages` puts target info only in the first user message; `SYSTEM_PROMPT.length > 2500`.
  - access: no header → 401; wrong → 403; `" ABC "` matches code `abc`.
  - quota: 50th call ok, 51st → 429 `reason "key"`; global limit 2 with two keys → third call 429 `reason "global"`.
  - handler free mode streams the fake chunks joined; refusal appends the Turkish note.
  - **Review Focus 5:** structured `value: null` → 502 with `errorTr`; model throws `APIError` → 503; limit → 429 body has `errorTr`.
- [ ] **Step 2:** FAIL. **Step 3:** Implement (`npm i @anthropic-ai/sdk @upstash/redis`). **Step 4:** PASS; typecheck clean.
- [ ] **Step 5:** Manual check (only if `ANTHROPIC_API_KEY` is set locally): one `free` and one `expression` request via `curl` return replies; log `usage.cache_read_input_tokens` > 0 on the second call.
- [ ] **Step 6:** Commit `feat: practice api with invite access and quotas`.

---

### Task 11: Practice UI

**Files:**
- Create: `src/practice/{targets,client}.ts`, `src/components/practice/{ModePicker,ChatThread,MessageInput,FeedbackCard,ExpressionPicker,InviteCodeForm}.tsx`; modify `src/app/practice/page.tsx`
- Test: `tests/unit/targets.test.ts`, `tests/e2e/practice.spec.ts` (API mocked with `page.route("**/api/practice", …)`)

**Interfaces:**
- Consumes: Task 10 types/statuses, `UserStore` session methods, `deriveVocabLists`, `useTodayAssignment`.
- Produces: `orderPickerCandidates(todayIds: string[], notLearnedIds: string[], allIds: string[]): string[]` (unique, that order); `pickChallengeTarget(todayIds, notLearnedIds, allIds, rand: () => number): string` (random from today ∪ notLearned, else from all).
- Produces: `sendPractice(req: PracticeRequest, inviteCode: string, onText: (full: string) => void): Promise<{ kind: "text"; text: string } | { kind: "structured"; value: StructuredReply } | { kind: "error"; status: number; messageTr: string }>` — network failure → `{ kind: "error", status: 0, messageTr: "Bağlantı yok. İnternetini kontrol edip tekrar dene." }`.
- Invite code: stored with `setSetting("inviteCode", …)`; `InviteCodeForm` shown when missing or after a 401/403 (`data-testid="invite-input"`, submit "Kaydet").

Screen rules: `ModePicker` cards Serbest sohbet / İfade pratiği / Hızlı görev (`data-testid="mode-free" | "mode-expression" | "mode-challenge"`); `?mode=expression&id=<id>` preselects. Expression mode opens `ExpressionPicker` (search + ordered list) unless preselected; challenge picks the target automatically and sends a first user message "Bana bir senaryo ver." Target pinned at top for those modes. `ChatThread` (`aria-live="polite"`, typing indicator while waiting), `MessageInput` (`data-testid="chat-input"`, `data-testid="chat-send"`, Enter sends, Shift+Enter newline, ignores Enter while `isComposing`, counter shows when > 400 chars, disabled > 500). `FeedbackCard` (`data-testid="feedback"`): verdict label Doğal / Anlaşılır / Hatalı with icon, `whatWorked`, `issue`, `moreNatural`, toggle "Türkçe açıkla" reveals `explanationTr`; on `natural` shows "Öğrendim olarak işaretle" (calls `setStatus(id,"learned")`). "Yeni sohbet" ends the session (`endActiveSession`). After 20 user turns input is replaced by "Bu sohbet doldu — Yeni sohbet başlat". Each successful send writes a `practice_message` event; the active session is saved after every turn and restored on reload. Errors render inline under the user's message with a "Tekrar dene" button (`data-testid="retry"`); 429 disables input with the server's `errorTr`; offline (`navigator.onLine === false`) shows "Pratik için internet gerekli."

- [ ] **Step 1: Write failing unit tests:** `orderPickerCandidates` order and uniqueness; `pickChallengeTarget` falls back to all ids when the first two lists are empty.
- [ ] **Step 2:** FAIL → implement `targets.ts` → PASS.
- [ ] **Step 3: Write e2e (mocked API):**
  - no invite code → `invite-input` shown; after saving, mode picker shown.
  - free chat: mocked streamed text appears in the thread; reload restores the conversation; `stat-practice` on Progress = 1.
  - expression mode from `/practice?mode=expression&id=rizz`: target pinned; mocked structured reply with verdict `natural` shows `feedback`, "Türkçe açıkla" reveals Turkish text, "Öğrendim olarak işaretle" makes `rizz` appear under Kelimelerim → Öğrendim.
  - **Review Focus 5:** mocked 429 → input disabled and message visible; mocked network abort → `retry` visible, user message still in thread, retry succeeds with the next mock.
- [ ] **Step 4:** Implement; run e2e → PASS.
- [ ] **Step 5:** Commit `feat: practice screen`.

---

### Task 12: PWA, data safety and Settings

**Files:**
- Create: `src/app/manifest.ts`, `src/app/sw.ts`, `src/lib/persist.ts`, `src/lib/install.ts`, `src/store/backup.ts`, `src/components/InstallPrompt.tsx`, `public/icons/icon-192.png`, `public/icons/icon-512.png`, `public/icons/maskable-512.png`, `README.md`
- Modify: `next.config.ts`, `src/app/settings/page.tsx`, `src/app/layout.tsx`
- Test: `tests/unit/backup.test.ts`, `tests/unit/install.test.ts`, `tests/e2e/pwa.spec.ts`

**Interfaces:**
- Produces: `BACKUP_VERSION = 1`; `BackupFileSchema` (Zod) `{ app: "slangdaily"; version: number; exportedAt: string; data: BackupData }`; `serializeBackup(data: BackupData, now: Date): string`; `parseBackup(text: string): { ok: true; data: BackupData } | { ok: false; errorTr: string }` — invalid JSON → "Dosya okunamadı."; wrong `app` or schema mismatch → "Bu bir SlangDaily yedeği değil."; `version > BACKUP_VERSION` → "Bu yedek daha yeni bir sürümden, uygulamayı güncelle.".
- Produces: `requestPersistentStorage(): Promise<boolean>` (no-op `false` when unsupported; called once, remembered in settings key `persistRequested`).
- Produces: `shouldShowInstallPrompt(s: { learnedCount: number; dismissed: boolean; standalone: boolean }): boolean` (true when `learnedCount >= 1 && !dismissed && !standalone`); `isIOS(ua: string): boolean`.
- Manifest: name "SlangDaily", short_name "SlangDaily", lang "tr", display "standalone", start_url "/", background `#0E0E0E`, theme `#C6F432`, icons above (acid on ink block mark "SD").
- Service worker: Serwist precache of the app shell and all routes' static output with `defaultCache` runtime caching; `/api/*` network-only. In `next.config.ts` wrap with `withSerwist({ swSrc: "src/app/sw.ts", swDest: "public/sw.js", disable: process.env.NODE_ENV === "development" })`; if the Next 16 build reports Serwist/Turbopack incompatibility, change the `build` script to `next build --webpack`.

Settings screen: Tema (Sistem / Açık / Koyu, `data-testid="theme-<pref>"`, uses `applyTheme`), Davet kodu (edit), "Yedeği indir" (`data-testid="backup-download"`, file `slangdaily-yedek-YYYY-MM-DD.json`), "Yedeği yükle" (`data-testid="backup-upload"`, confirm dialog "Mevcut verilerin bu yedekle değiştirilecek. Devam edilsin mi?"), "Tüm verileri sıfırla" (confirm, `--danger`). `InstallPrompt`: dismissible sheet after the first learned item; iOS text "Paylaş simgesine dokun → Ana Ekrana Ekle", others use the `beforeinstallprompt` event.

README: what the app is, `npm` scripts, env vars from Global Constraints with descriptions, Vercel deploy steps (import repo, set env vars, Upstash free database), how to add invite codes.

- [ ] **Step 1: Write failing unit tests:** backup round-trip (`parseBackup(serializeBackup(d))` deep-equals `d`); **Review Focus 4:** `"{oops"`, `{"app":"other"}`, and `version: 2` each return the right `errorTr`; `shouldShowInstallPrompt` truth table; `isIOS` for an iPhone UA.
- [ ] **Step 2:** FAIL → implement → PASS.
- [ ] **Step 3: Write e2e:** theme switch to `theme-dark` sets `data-theme="dark"` and survives reload; backup download produces JSON whose `app` is `slangdaily`; uploading an invalid file shows "Bu bir SlangDaily yedeği değil." and a previously learned item is still learned; after one page load, `context.setOffline(true)` and reload `/` still shows Today; `/manifest.webmanifest` returns `display: "standalone"`.
- [ ] **Step 4:** Implement; `npm run build` succeeds; run e2e → PASS.
- [ ] **Step 5:** Commit `feat: pwa, backup and settings`.

---

### Task 13: Final verification

- [ ] **Step 1:** `npm run typecheck && npm test && npm run e2e` → all PASS.
- [ ] **Step 2:** Run the ui-ux-pro-max pre-delivery checklist (`references/pro-rules.md`) against every screen in light and dark at 375px width; fix findings with a test where behaviour changes.
- [ ] **Step 3:** Screenshot Today, Explore, Practice (feedback card) and Progress in both themes at 375×812 into `docs/screenshots/` for the owner.
- [ ] **Step 4:** Commit `chore: verification pass` and push.
