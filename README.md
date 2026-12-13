# SlangDaily

A mobile-first PWA for Turkish learners of English slang. Every day it serves five real expressions (Gen Z, internet, dating, friends, reactions, gaming and everyday speech), keeps a personal vocabulary and progress on the device, and offers AI practice with Claude Haiku behind invite codes. The interface is Turkish; the expressions and dialogues are English.

All learning data lives in IndexedDB on the device. Use Settings (Ayarlar) to download or restore a JSON backup.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Dev server (service worker disabled) |
| `npm run build` | Production build (`next build --webpack`, required by Serwist; also writes `public/sw.js`) |
| `npm start` | Serve the production build |
| `npm test` | Unit tests (Vitest) |
| `npm run e2e` | End-to-end tests (Playwright, builds and serves on port 3100) |
| `npm run typecheck` | TypeScript check |
| `npm run lint` | ESLint |

Install Playwright's browser once with `npx playwright install chromium`. In an environment with a preinstalled Chromium, point Playwright at it instead: `PW_CHROMIUM_PATH=/path/to/chromium npm run e2e` (see `.env.example`).

## Environment variables

Copy `.env.example` to `.env.local`. All are server-side.

| Variable | Description |
| --- | --- |
| `ANTHROPIC_API_KEY` | Anthropic API key for the practice route |
| `UPSTASH_REDIS_REST_URL` | Upstash Redis REST URL (usage counters) |
| `UPSTASH_REDIS_REST_TOKEN` | Upstash Redis REST token |
| `INVITE_CODES` | Comma-separated list of valid invite codes |
| `ACCESS_MODE` | `invite` (the only mode built in the MVP) |
| `CODE_DAILY_LIMIT` | Practice requests per invite code per UTC day (default 50) |
| `GLOBAL_DAILY_LIMIT` | Practice requests for the whole app per UTC day (default 1000) |
| `PW_CHROMIUM_PATH` | Optional, e2e only: path to a Chromium binary |

In production the practice route answers 503 ("Pratik şu an kullanılamıyor.") unless the Anthropic key and both Upstash variables are set. Outside production it falls back to in-memory counters.

## Deploy on Vercel

1. Push the repository to GitHub and import it in Vercel.
2. Create a free database at Upstash (Redis) and copy its REST URL and token.
3. In Project Settings, Environment Variables, set `ANTHROPIC_API_KEY`, `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`, `INVITE_CODES`, `ACCESS_MODE=invite` and optionally the two limits.
4. Deploy. The build command is `npm run build`.

## Adding invite codes

Append codes to `INVITE_CODES` (comma-separated) in Vercel and redeploy. Use long random codes, one per person, for example from `openssl rand -hex 8`; short or word-like codes can be guessed (the server blocks an IP after 20 wrong attempts per day, but a strong code is the real protection). Each code gets its own daily quota; remove a code from the list to revoke it. Users enter their code on the Practice screen or in Settings.
