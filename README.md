# GHWrapped — Final Launch Edition

> Type any GitHub username → watch a cinematic story of their coding year → flex a tier card, download it in three layouts, and battle your friends. Built by [Estiak Ahmed](https://github.com/Demi-Celestor) · MIT.

**Stack**: Next.js 15 (App Router) · TypeScript · Tailwind CSS · Framer Motion · GitHub GraphQL API v4 · Upstash Redis · `next/og` · Web Audio API (procedural sound) · Vercel.

---

## What's in this edition

- **12-scene cinematic story** — hook, big number, day-by-day timelapse (with hottest-month highlight), weekly-rhythm chart, streak & ghost mode, peak day, repo leaderboard, stars & followers spotlight, language DNA, personality + collectible badges, tier reveal, CTA.
- **Battle mode** — `/battle/you/vs/them`: six scored categories, language-compatibility %, verdict with full breakdown, its own OG card, and a "Challenge a friend" CTA at the end of every solo story.
- **Three share-card layouts** — MINIMAL (big number + personality), POSTER (stats grid, the default), TERMINAL (retro ASCII) — each downloadable in four formats (Story 9:16, Post 1:1, **4:5 portrait 1080×1350**, Card 3:4) at **2× resolution**.
- **Procedural sound design** — Web Audio only, zero audio files: pad swell on intro, ticks on count-ups, whoosh on transitions, chime + confetti on the final card, optional lo-fi beat. Starts after first tap (autoplay-safe), mute persists in localStorage.
- **Year selector** — pick the current year or the three before it on the landing page; every layer honors `?year=` (API, cache keys, OG cards, metadata).
- **GitHub OAuth (optional)** — sign in to unlock your private contribution counts. Short-lived 1-hour cookie, no long-term token storage, fully isolated from public caches. The app runs perfectly without it.
- **Landing page** — one screen: live assembling heatmap background, "N wrappeds generated" live counter (Upstash), famous-dev quick-try chips (torvalds, gaearon, sindresorhus, antfu, yyx990803, kentcdodds), battle entry.
- **Cinematic layer** — animated mesh gradients per scene, film grain, blur-spring scene transitions, personality-accent progress bars, tap ripples, confetti, real fetch-step loading sequence. All disabled under `prefers-reduced-motion`.

## Quickstart

```bash
npm install
cp .env.example .env   # then fill in GITHUB_TOKEN (see below)
npm run dev            # http://localhost:3000
```

No token yet? The app still runs in **demo mode** — [`/wrapped/demo`](http://localhost:3000/wrapped/demo) serves a deterministic sample persona, and every other username returns a friendly "add a token" state.

## Environment variables

| Variable | Required | What it does |
| --- | --- | --- |
| `GITHUB_TOKEN` | for real data | Classic PAT with **zero scopes** (public data needs none). Create at github.com/settings/tokens → classic → no boxes checked. Server-side only. |
| `UPSTASH_REDIS_REST_URL` / `..._TOKEN` | production | Redis cache + live counter + per-user view counters. Without it: in-memory cache (fine for dev) and the landing counter hides itself. |
| `NEXT_PUBLIC_SITE_URL` | production | Canonical origin for OG metadata + share links. |
| `NEXT_PUBLIC_SITE_HANDLE` | no | Override the author handle on share cards (defaults to `@Demi-Celestor`). |
| `GITHUB_OAUTH_CLIENT_ID` | optional | GitHub OAuth App client id. Set **both** OAuth vars to enable "Sign in with GitHub" (private contributions). Leave unset to run anonymous-only. |
| `GITHUB_OAUTH_CLIENT_SECRET` | optional | GitHub OAuth App client secret. Callback URL: `https://your-domain/api/auth/github/callback`. |

## How the data flows

```
username+year ──► app/api/wrapped/[username]  (single GraphQL query)
                       │  cache: Upstash wrapped:{user}:{year}, 24h TTL (demo: 5min)
                       │  OAuth self-fetches bypass every cache (private data)
                       │  single-flight: concurrent cold requests = one GitHub call
                       ▼
                  lib/aggregate.ts → WrappedData
                       │  (contributions, streaks, peak, day-of-week, busiest month,
                       │   languages, stars, followers, badges, personality, tier)
   ┌──────────┬───────┼────────────┬──────────────┐
   ▼          ▼       ▼            ▼              ▼
StoryPlayer  OG card  battle page  battle OG    sessionStorage
(12 scenes)  POSTER  (2 fetches)  (2 fetches)  (client warm cache)
```

## The tier system

| Tier | Range | Rarity | Emblem |
| --- | --- | --- | --- |
| Tutorial | 0–99 | Common | LVL 1 |
| NPC | 100–299 | Common | NPC |
| Side Quest | 300–599 | Rare | XP |
| Certified Dev | 600–1499 | Epic | CERT |
| Main Character | 1500–2999 | Epic | MC |
| Final Boss | 3000+ | Legendary | BOSS |

## Battle mode

`/battle?challenge=you` (entry form) → `/battle/[user1]/vs/[user2]` (the match). Six categories, 1 point each: **contributions, longest streak, peak day, active days, followers, stars**. Category ties are broken by total contributions. Language compatibility = Σ min(shareA, shareB) over shared languages. Both users' data comes from the same cached single-user layer — a battle is just two cache hits. Unfurls its own OG card (`/og/battle/a/vs/b`).

## Sound design (Web Audio, zero files)

`lib/sound.ts` — a singleton engine: pad swell (intro), tick (count-ups, rate-limited), whoosh (transitions), slam (tier reveal), chime (final card + confetti), lo-fi beat (oscillator kick/hat/bass under the story). The AudioContext is created on the first user tap (autoplay-safe); mute persists via `localStorage: ghw:muted`.

## Share cards

Scene 12 picker: **layout** (Minimal / Poster / Terminal) × **format** (Story 1080×1920 · Post 1080×1080 · Portrait 1080×1350 · Card 1080×1440). Frames render off-screen at true pixel size and capture at `pixelRatio: 2` → e.g. portrait PNGs come out at 2160×2700. The OG route (`/og/[username]?year=`) renders the POSTER layout server-side at 1200×630.

## Testing the edge cases

| Case | Where | Behavior |
| --- | --- | --- |
| Typo / no such user | `/wrapped/defininitely-not-real` | Friendly "we looked everywhere" + did-you-mean chips |
| Brand-new account | 0 contributions | "Chapter 1 awaits" 3-scene variant |
| Mega accounts | `torvalds` | Count-up capped at 2s; `toLocaleString` everywhere |
| Rate limit (403/429) | API | 503 + "GitHub is asking us to slow down" |
| Invalid year | `?year=1999` | Clamped to 2008 (GitHub's floor) |
| Battle with no-data user | `/battle/a/vs/ghost` | Friendly "battle never started" card |
| OAuth not configured | `/auth` | "Runs perfectly on public data" degrade |
| Private data | signed-in self only | `Cache-Control: private, no-store`; never touches shared cache |
| Reduced motion | OS setting | Static scenes, no auto-advance, no grain/mesh/confetti |

## Push & deploy

```bash
git add -A && git commit -m "GHWrapped — final launch edition"
git push
```

Then on Vercel: import repo (zero config), add env vars (`GITHUB_TOKEN`, `NEXT_PUBLIC_SITE_URL`, the two `UPSTASH_*` keys, and optionally the two `GITHUB_OAUTH_*` keys). See `QA-CHECKLIST.md` for the pre-push test script.

## Honest limitations

- Private contributions need sign-in (OAuth unlock); anonymous is public-data only.
- The calendar counts activity events, not lines of code.
- Language stats cover the top 100 most-recently-pushed non-fork repos.
- Battle mode uses public data for both fighters.

## V2 ideas

Video export via MediaRecorder · team/org wrappeds · year-over-year recap · sound volume mixer.
