# SlangDaily — Technical & Visual Design

Date: 2026-12-13
Status: Draft, awaiting owner approval
Source: owner's spec `docs/project-definition.md` (the requirements; this document does not
repeat them) + design conversation of 2026-12-13. Section numbers like "spec 4.3" refer to it.
Design data: ui-ux-pro-max skill (styles, palettes, typography, UX guidelines, Next.js stack rules).

Decisions marked **(owner)** were made by the owner in conversation. Decisions marked **(call)** are
the designer's calls with a reason; the owner can overturn any of them.

---

## 1. Intent

SlangDaily helps B2+ Turkish-speaking English learners understand and use real informal English:
slang, Gen Z language, internet expressions and natural conversational structures. The loop is
Discover → Understand → Observe → Practice → Remember: a few expressions a day, each in context,
practised with a friendly AI partner, with progress kept over time.

This document fixes the technology stack, frontend architecture, visual identity, color, type,
themes, motion and the main UI decisions, so the MVP can be planned and built from it.

## 2. Goals, non-goals, anti-goals

**Goals**
- A mobile-first app that feels like an app on a phone, built and run cheaply by one person.
- A visual identity with internet-culture energy that still reads as an adult product.
- One shared source of truth for content and one for user progress, so Daily, Explore,
  My Vocabulary and Progress always agree.
- AI practice whose cost stays predictable during the test phase and can be opened to the public.

**Non-goals (MVP)**
- User accounts, cloud sync, social features, leaderboards, complex gamification.
- Native app-store builds.
- Authoring the 300-expression database (separate workstream; see §15).

**Anti-goals (a failure even if it works)**
- Looking like a children's app (claymorphism, Comic-style fonts, mascots).
- Fake or hardcoded statistics.
- An AI bill that one leaked link can run up.
- Praise for wrong usage from the AI partner.

## 3. Constraints

- Owner is building alone; prefer one codebase, managed hosting, free tiers.
- Users are Turkish speakers: Turkish UI text and Turkish characters (ğ, ş, ı, İ, ç, ö, ü)
  must render correctly in all fonts.
- **(owner)** User data lives only on the device; no accounts.
- **(owner)** AI model is Claude Haiku (`claude-haiku-5-5`).
- **(owner)** Rollout: owner + small test group first, public later.
- On-device data can be wiped by the browser: iOS Safari may clear storage of a site that is not
  added to the home screen after ~7 days without use; clearing site data removes everything.
- Practice needs network; everything else should work offline.

## 4. Decisions log

| Topic | Decision | Who |
|---|---|---|
| Platform | Mobile-first PWA, Next.js | owner |
| User data | On device only | owner |
| AI model | Claude Haiku 5.5 | owner |
| Visual direction | "Vibrant & Block-based", softened | owner |
| Theme | Light + dark, follows system, user-overridable | owner |
| Typography | Space Grotesk (headings, expressions) + Inter (body) | owner |
| Palette | Ink + acid green, category colors | owner |
| Motion | Light and meaningful | owner |
| AI access | Invite code + per-code daily limit + global daily cap | owner |
| UI language | Turkish UI chrome; expressions/dialogues in English | call (B2+ Turkish speakers; meanings are Turkish already) |
| Data safety | Persistent-storage request + "add to home screen" prompt + JSON backup export/import | owner |
| Seed content | Designer drafts ~30 expressions, owner reviews and corrects | owner |

## 5. Approaches considered

### 5.1 Platform
- **Mobile PWA with Next.js — picked (owner).** One codebase, no store review, installable to the
  home screen, server routes keep the API key secret.
- Expo / React Native: real store apps, but a separate API server is still required and release
  cycles are slower.
- Flutter: strong animation, but outside the React ecosystem and also needs a separate backend.

### 5.2 Protecting the AI endpoint
- **Invite code + limits — picked (owner).** Practice asks once for an invite code. Each code has
  a daily message cap; a global daily cap stops all practice when reached. Going public flips a
  setting to anonymous device limits + bot check. Fits "small test now, public later" and keeps
  data on the device. **MVP scope:** invite mode only; the access check sits behind one
  `AccessPolicy` interface so public mode (device id + Turnstile) is added later without
  touching the route. Public mode is not built in the MVP.
- Accounts now (Supabase auth): strongest for public use and enables sync, but reverses the
  on-device decision and roughly doubles MVP work.
- Hidden URL + spend cap in the Anthropic console only: almost no work, but one person can burn
  the whole budget and it cannot go public.

## 6. Technology stack

| Layer | Choice | Reason |
|---|---|---|
| Framework | Next.js (App Router) + React + TypeScript | owner's platform pick; server routes for AI |
| Styling | Tailwind CSS v4 with CSS-variable design tokens (§8) | (call) tokens switch light/dark in one place |
| Fonts | `next/font/google`, subsets `latin` + `latin-ext` | skill rule "use next/font"; `latin-ext` carries Turkish glyphs |
| Icons | Lucide (SVG) | (call) skill rule: SVG icons, never emoji as icons |
| PWA | Web app manifest + service worker via Serwist (`@serwist/next`) | (call) maintained successor of next-pwa; precaches app shell + content |
| Local data | IndexedDB via Dexie + `dexie-react-hooks` (`useLiveQuery`) | (call) structured queries for stats/history; live queries keep every screen in sync |
| Content | Typed JSON in repo, validated with Zod at build/test time | (call) shared, versioned, offline; no DB needed for static content |
| AI | `@anthropic-ai/sdk` in a Next.js route handler, model `claude-haiku-5-5` | owner's model pick |
| Rate limits | Upstash Redis (free tier) counters | (call) serverless-friendly, no server to run |
| Hosting | Vercel | (call) zero-config Next.js, free tier fits test phase |
| Tests | Vitest (logic), Playwright (key flows) | (call) |

Secrets/config (server env): `ANTHROPIC_API_KEY`, `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`,
`INVITE_CODES` (comma list), `ACCESS_MODE` (`invite` | `public`), `CODE_DAILY_LIMIT` (default 50),
`GLOBAL_DAILY_LIMIT` (default 1000 messages).

## 7. Information architecture

Bottom tab bar, 5 tabs (skill rule: bottom nav ≤ 5), labels in Turkish with icons:

| Tab | Route | Spec section |
|---|---|---|
| Bugün (Today) | `/` | 4.1 Daily Learn |
| Keşfet (Explore) | `/explore` | 4.2 Explore |
| Kelimelerim (My Words) | `/vocab` | 4.3 My Vocabulary |
| Pratik (Practice) | `/practice` | 4.4 Practice |
| İlerleme (Progress) | `/progress` | 4.5 Progress |

Other routes: `/e/[id]` expression detail (deep-linkable, back button returns to where the user
came from), `/today/history` previous days, `/settings` (theme, invite code, reset data) reached
from a header icon. Each tab keeps its own scroll position and filters when the user switches tabs.

## 8. Visual identity

### 8.1 Style
"Vibrant & Block-based" (ui-ux-pro-max: best for Gen Z, social, youth consumer), softened:
- Flat color blocks, no gradients, no glass/blur.
- Primary cards and buttons: 2px ink border + hard offset shadow `4px 4px 0` in ink.
  Secondary surfaces: 1px border, no shadow. Shadows are used on at most one or two elements per
  screen so the style stays calm.
- Corner radius 14px on cards, 12px on buttons, full pill on chips (softening the brutalist edge).
- Expression terms are the hero of every card: large, tight, lowercase as written in real use.

### 8.2 Color tokens

All text pairs checked against WCAG AA (4.5:1 normal text). Ratios measured.

| Token | Light | Dark | Use |
|---|---|---|---|
| `--bg` | `#FAFAF7` | `#0E0E0E` | app background |
| `--surface` | `#FFFFFF` | `#1A1A1A` | cards, sheets |
| `--ink` | `#111111` | `#F5F5F0` | primary text, block borders/shadows |
| `--muted` | `#5C5C57` (6.4:1) | `#A3A3A0` (6.9:1 on surface) | secondary text |
| `--border` | `#E4E4DF` | `#2A2A2A` | hairlines (decorative only) |
| `--accent` | `#C6F432` | `#C6F432` | fills: primary button, "Learned" state, active tab |
| `--on-accent` | `#111111` (14.7:1) | `#111111` | text/icons on accent |
| `--accent-text` | `#4D7A00` (4.9:1) | `#C6F432` (15.1:1) | accent used **as text** |
| `--danger` | `#C62828` (5.4:1) | `#FF6B6B` (6.3:1) | errors, "potentially offensive" |
| `--on-danger` | `#FFFFFF` (5.6:1) | `#111111` | text on danger fill |

Rule: acid green is never used as text on a light background (1.2:1). In dark mode the block
shadow uses `#000000` and block borders use `--ink`.

**Category colors** (chip fills, always with `#111111` text, ≥ 7.9:1):

| Category | Fill |
|---|---|
| Everyday Slang | `#C6F432` |
| Gen Z | `#FF7AC6` |
| Social Media & Internet | `#7AB8FF` |
| Dating & Relationships | `#FF9F5A` |
| Friends & Social Life | `#FFD84D` |
| Reactions & Emotions | `#B79CFF` |
| Gaming & Online Culture | `#5FE3D0` |
| Natural Sentence Structures | `#D4D4CF` |

Color is never the only signal: chips always carry the category name, statuses carry an icon + word.

**Usage warning badges** (spec §7): outline badge with icon + Turkish label.
Informal (`--muted`), Context-dependent (`--muted`), Region-specific (`--muted`),
Outdated/declining (`--muted`, clock icon), Potentially offensive (`--danger`, alert icon).

### 8.3 Typography

- Display/headings and expression terms: **Space Grotesk** 600/700.
- Body, UI, dialogues, Turkish meanings: **Inter** 400/500/600.
- Both via `next/font/google` with `latin-ext`; `display: swap`.

| Token | Size / line-height | Font | Use |
|---|---|---|---|
| `display` | 36 / 1.1 | Space Grotesk 700 | expression term on card/detail |
| `h1` | 28 / 1.15 | Space Grotesk 700 | screen titles |
| `h2` | 22 / 1.2 | Space Grotesk 600 | section titles |
| `body-lg` | 18 / 1.5 | Inter 400 | Turkish meaning |
| `body` | 16 / 1.5 | Inter 400 | default; all inputs ≥16px (prevents iOS zoom) |
| `small` | 14 / 1.45 | Inter 500 | chips, labels, meta |
| `micro` | 12 / 1.4 | Inter 600, uppercase, +4% tracking | eyebrow labels ("BUGÜN · 2/5") |

Long terms ("main character energy") wrap at word boundaries with `text-wrap: balance`; no
truncation of expression terms.

### 8.4 Spacing, size, elevation
- 4px grid. Spacing scale: 4, 8, 12, 16, 24, 32, 48.
- Screen side padding 16px; card padding 16–20px.
- Touch targets ≥ 44×44px, ≥ 8px apart.
- Safe areas respected (`env(safe-area-inset-*)`) for the tab bar and chat input.
- Max content width 560px, centered, so the app still looks right on tablets/desktop.

### 8.5 Themes
- Default: follow `prefers-color-scheme`. Settings offers System / Light / Dark; choice stored on
  device. Theme applied before first paint (inline script setting `data-theme`) to avoid a flash.
- Both themes use the same token names (§8.2); components never use raw hex values.

## 9. Motion

Principle: motion confirms an action or shows where something came from; at most 1–2 animated
elements per view (skill rule).

| Token | Value | Use |
|---|---|---|
| `--dur-fast` | 150ms | press feedback, toggles |
| `--dur-base` | 220ms | card enter, status change |
| `--dur-slow` | 320ms | sheet/page enter |
| `--ease-out` | `cubic-bezier(0.2, 0.8, 0.2, 1)` | entering |
| `--ease-in` | `cubic-bezier(0.4, 0, 1, 1)` | exiting (exits ~30% faster than enters) |

Specific animations:
- **Press on block buttons/cards:** shadow collapses from 4px to 0 and element moves 4px (feels
  physically pressed), `--dur-fast`.
- **Mark as Learned:** button fills with acid, check icon scales 0.6 → 1, `--dur-base`; the
  day's progress counter ticks up.
- **Daily card enter:** fade + 8px rise, `--dur-base`.
- **Conversation example:** bubbles appear in order, 80ms stagger, once per card.
- **AI reply:** typing indicator, then streamed text; feedback card slides up 8px + fade.
- **Tab change:** no slide; content crossfade `--dur-fast`.

Implementation: CSS transitions/keyframes only (no animation library) **(call)**: enough for this
list and adds no bundle weight. `prefers-reduced-motion: reduce` → no movement, opacity changes
only, no stagger.

## 10. Screens (text sketches)

**Bugün (Today)**
```
┌───────────────────────────┐
│ SlangDaily    [flame] 12 ⚙│
│ BUGÜN · 2/5 öğrenildi     │
│ ┌───────────────────────┐ │
│ │ [GEN Z]   [informal]  │ │
│ │ lowkey                │ │
│ │ biraz, belli etmeden  │ │
│ │ A: I lowkey wanna go… │ │
│ │ B: Same, this party…  │ │
│ │ [■ Öğrendim] [Henüz]  │ │
│ └───────────────────────┘ │
│ ● ● ○ ○ ○   Detay →       │
│ Önceki günler →           │
├───────────────────────────┤
│ Bugün Keşfet Kelimeler …  │
└───────────────────────────┘
```
One card at a time, swipe or dots/arrows to move between the day's 4–5 items. Tapping the card
opens `/e/[id]`.

**Expression detail `/e/[id]`**: term, Turkish meaning, English explanation, category chip,
tone chips (casual, sarcastic…), usage warnings, "when to use / when not to", full conversation(s),
related expressions (tappable), favorite toggle, Learned/Not learned toggle, "Bununla pratik yap"
button → Practice in Expression mode with this item preselected.

**Keşfet (Explore)**: search field on top (matches term, meaning, keywords; Turkish-insensitive
matching so "i/ı/İ" and accents don't block results), horizontal category chips, status filter
(Hepsi / Öğrendim / Öğrenmedim / Favoriler), list rows: term + meaning + category dot + status icon.

**Kelimelerim (My Words)**: segmented control Öğrendim / Öğrenmedim / Favoriler. Each row allows
changing status and favorite inline. Empty states explain how items get here.

**Pratik (Practice)**: mode picker (Serbest sohbet / İfade pratiği / Hızlı görev) → chat.
Chat: bubbles, input pinned above keyboard with send button (Enter sends, Shift+Enter newline,
IME-safe), remaining daily messages shown subtly. In Expression and Quick Challenge modes the
target expression is pinned at the top, and feedback arrives as a card (§12).

**İlerleme (Progress)**: stat tiles (öğrenilen, öğrenilmeyen, seri), 7-day bar chart of items
learned + practice sessions, this week vs last week. All numbers computed from stored activity.

## 11. Data model

### 11.1 Content (shared, static, in repo)
```ts
type Expression = {
  id: string;                 // stable slug, e.g. "lowkey" — never reused or renamed
  term: string;               // "lowkey"
  meaningTr: string;          // Turkish meaning
  explanationEn: string;      // English definition
  category: Category;         // one of the 8 categories in §8.2
  register: "everyday" | "internet" | "platform-specific";
  status: "current" | "declining" | "dated";
  difficulty?: 1 | 2 | 3;     // expression complexity, not CEFR level
  tones: Tone[];              // casual | sarcastic | ironic | humorous | affectionate | …
  usageContext: string;       // when/why/how it is used
  avoidWhen?: string;         // when it is inappropriate
  warnings: Warning[];        // informal | offensive | region-specific | outdated | context-dependent
  regions?: string[];         // e.g. ["US"], ["UK"]
  examples: { lines: { speaker: "A" | "B"; text: string }[]; noteTr?: string }[];
  relatedIds: string[];
  keywords: string[];         // search aids
  sources?: string[];         // research references for validation
};
```

### 11.2 User data (IndexedDB, keyed by expression id)
| Table | Key | Fields |
|---|---|---|
| `status` | `expressionId` | `state: "learned" \| "not_learned"`, `updatedAt` |
| `favorites` | `expressionId` | `addedAt` |
| `dailyAssignments` | `date` (YYYY-MM-DD local) | `expressionIds[]`, `createdAt` |
| `events` | auto id | `type: "learned" \| "unlearned" \| "practice_message" \| "practice_session"`, `expressionId?`, `at` |
| `practiceSessions` | id | `mode`, `expressionId?`, `messages[]`, `createdAt`, `endedAt?` |
| `settings` | key | theme, invite code |

- Status and favorite are independent (spec 4.3).
- No status record = never seen. An item enters "Öğrenmedim" when it is explicitly marked
  not learned, **or** it was assigned on a past day and never marked learned **(call)**, so
  skipped items still show up for review.
- Progress numbers (learned counts, daily/weekly activity, streak) are derived from `status`
  and `events`; nothing is stored pre-aggregated.
- Streak = consecutive local days with ≥1 learned or practice event, counting today if active,
  else ending yesterday **(call)**.
- **Data safety (owner):** on first launch call `navigator.storage.persist()`; show a dismissible
  "Ana ekrana ekle" prompt (iOS: short instructions, Android/Chrome: install prompt) after the
  user's first learned item; Settings has "Yedeği indir" (JSON file of all user tables, with a
  schema version) and "Yedeği yükle" (validates with Zod, confirms before replacing data).
- All access goes through one `UserStore` interface so a cloud-sync implementation can replace
  IndexedDB later without touching screens.

### 11.3 AI practice data
Kept in `practiceSessions`, separate from content. The server holds no conversation state.

## 12. Daily learning logic

1. On open, compute today's local date. If `dailyAssignments[today]` exists, show it (stable
   across reloads).
2. Otherwise choose 5 expressions: candidates = never assigned and not learned; pick round-robin
   across categories (variety), prefer `status: current`, and keep `difficulty` mixed. Save the
   assignment.
3. When fewer than 5 fresh candidates remain, fill with "not learned" items from oldest
   assignment first.
4. Previous days stay browsable in `/today/history`. Learned state is never reset by a new day.
5. Selection is a pure function (`pickDaily(content, userState, date)`) so it is unit-tested.

## 13. AI practice

### 13.1 Server route
`POST /api/practice` (Node runtime):
1. Access check: `ACCESS_MODE=invite` → header `x-invite-code` must be in `INVITE_CODES`;
   `public` → anonymous device id + Cloudflare Turnstile token (**not in MVP**; see §5.2).
2. Limits (Upstash, keys expire after 48h): per code (or device) per day ≤ `CODE_DAILY_LIMIT`;
   global per day ≤ `GLOBAL_DAILY_LIMIT`. Over limit → 429 with a Turkish "yarın tekrar gel" message.
3. Validate input: user message ≤ 500 chars; session ≤ 20 user turns (then the UI offers a new
   chat). The whole session history is sent each turn and never trimmed — trimming would break
   prompt caching and replayed thinking.
4. Call Claude with `@anthropic-ai/sdk`.

### 13.2 Model settings
- `model: "claude-haiku-5-5"` ($0.10 / $0.50 per million input/output tokens).
- `output_config: { effort: "low" }` and `thinking: { type: "disabled" }`: chat-style work. The
  client keeps only message text, so no thinking blocks would be replayed; disabling thinking
  (allowed on Haiku 5.5 at effort `high` or below) avoids history-check errors and saves tokens.
- System prompt is fixed text (persona, rules, mode instructions, feedback rubric), placed first
  and long enough (> 512 tokens) to be cached; the selected expression's content goes in the first
  user turn, not the system prompt, so the cached prefix is identical for every user.
  Top-level automatic prompt caching is enabled.
- Free Chat replies stream to the client (`client.messages.stream`).
- Expression Practice and Quick Challenge return structured output (`output_config.format`, JSON
  schema), not streamed, because the UI renders a feedback card:
  ```
  { reply: string,
    feedback?: { verdict: "natural" | "understandable" | "incorrect",
                 whatWorked?: string, issue?: string,
                 moreNatural?: string, explanationTr?: string } }
  ```
- `stop_reason: "refusal"` (Haiku has safety classifiers and no server-side fallback) → friendly
  Turkish message, session continues.
- Errors (overloaded, network) → retry button on the failed message; the SDK already retries twice.

### 13.3 Persona & feedback rules (system prompt content)
Friendly peer, not an examiner; short replies (≤ 3 sentences unless asked); adapts to the user's
level; explains unknown expressions briefly; never praises incorrect use: says what works, what
is off, and the natural version; Turkish explanation only when the user taps "Türkçe açıkla" or
asks. Quick Challenge: one short real-life scenario, user replies, feedback, next scenario.

### 13.4 Mode details (calls)
- **Free Chat** streams plain text. It still corrects clear misuse of slang, inline and briefly
  ("small note: people usually say …"), and naturally introduces one expression at a time when
  relevant. No feedback card.
- **Expression Practice** target: chosen by the user (picker defaults to today's items, then
  not-learned items, then search over the whole library), or preselected from the detail page.
- **Quick Challenge** target: picked by the app, not the model, from today's items + not-learned
  items (random), falling back to the whole library; the expression is sent in the first user
  turn so the scenario fits it.
- **"Türkçe açıkla"** on a feedback card shows `explanationTr` that already came back (the schema
  always fills it), so no extra call. In Free Chat it sends a normal message ("Türkçe açıklar
  mısın?") which counts as one message against the daily limit.

### 13.5 Practice and learning status (call)
Practice never changes learning status automatically; the spec makes status the user's choice.
After a "natural" verdict the feedback card offers a one-tap "Öğrendim olarak işaretle".
Practice counts toward Progress only as practice activity (messages and sessions per day).

### 13.6 Practice history (call)
No history screen in the MVP. Only the current session is kept in full (so it survives a reload);
when a new session starts, the previous one is reduced to a summary record (mode, expression id,
message count, dates) for Progress. Viewing or resuming old chats can be added later.

### 13.7 Practice UI states
idle · sending · streaming · feedback shown · limit reached · offline · invite code needed.

## 14. Quality bar

- WCAG AA contrast (checked in §8.2), visible focus ring (2px `--ink` outline + 2px offset),
  keyboard reachable controls, `aria-label` on icon-only buttons, live region for streamed AI text.
- Reduced motion honoured (§9).
- Offline: Today, Explore, My Words, Progress work offline; Practice shows an offline state.
- Performance: content JSON for 300 items is small (estimated < 400 KB); load per category
  lazily if it grows; fonts via `next/font` (no layout shift).
- Tests: `pickDaily`, streak and stats calculations, status/favorite independence, rate-limit
  logic (unit); Today → Learned → appears in My Words and Progress, Explore search/filter,
  Practice with a mocked API (e2e).

## 15. Dependency: content workstream

The 300 validated expressions are a separate project (research + validation + Turkish meanings +
dialogues). This design fixes only the schema (§11.1). The MVP is built against a seed of ~30
hand-checked expressions covering all 8 categories; the full set is added when ready, validated by
the Zod schema in CI.

**Seed (owner):** the designer drafts the ~30 seed expressions (about 4 per category, Turkish
meaning, explanation, warnings, at least one two-person dialogue each, sources where verifiable)
as an early plan task; the owner reviews and corrects them. Development uses the draft right
away; the owner's corrections replace it when ready.

## 16. Left to the builder

- Exact component file structure and naming.
- Swipe gesture implementation on Today cards (must also work with buttons/keyboard).
- Copywriting of Turkish UI strings (keep short, friendly; reviewed by owner).
- Chart rendering for the 7-day bars (simple SVG is enough).
- App icon and splash (block style, acid on ink); final logo is outside this document.
