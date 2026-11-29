# GHWrapped

> Type any GitHub username → watch a cinematic, Spotify-Wrapped-style story of their coding year → get a shareable tier card that advertises the app back to everyone who sees it.

**Built by [Estiak Ahmed](https://github.com/Demi-Celestor)** · MIT License

**Stack**: Next.js 15 (App Router) · TypeScript · Tailwind CSS · Framer Motion · GitHub GraphQL API v4 · Upstash Redis · `next/og` · Vercel.

---

## Quickstart

```bash
npm install
cp .env.example .env   # then fill in GITHUB_TOKEN (see below)
npm run dev            # http://localhost:3000
```

No token yet? The app still runs in **demo mode** — [`/wrapped/demo`](http://localhost:3000/wrapped/demo) serves a deterministic sample persona ("Demo Dev", 1,847 contributions), and every other username returns a friendly "add a token" state.

## Environment variables

| Variable | Required | What it does |
| --- | --- | --- |
| `GITHUB_TOKEN` | for real data | Classic PAT with **zero scopes** (public data needs none). Create at github.com/settings/tokens → classic → no boxes checked. Server-side only — never exposed to the client. |
| `UPSTASH_REDIS_REST_URL` / `..._TOKEN` | production | Redis cache (free tier) + the milestone counters. Without it the app falls back to an in-memory cache — fine for dev, use Upstash in production (viral traffic, multiple lambdas). |
| `NEXT_PUBLIC_SITE_URL` | production | Canonical origin for OG metadata + share links, e.g. `https://ghwrapped.vercel.app`. |
| `NEXT_PUBLIC_SITE_HANDLE` | no | Override the author handle stamped on share cards (defaults to `@Demi-Celestor`). |

Everything is already branded — name, footer, cards and OG images read from `lib/site.ts`. Change `SITE.author` / `SITE.github` there if you ever fork it.

## How the data flows

```
username ──► app/api/wrapped/[username]  (single GraphQL query)
                 │  cache miss?  Upstash / memory  keyed wrapped:{user}:{year}, 24h TTL
                 │  single-flight: concurrent cold requests = one GitHub call
                 ▼
            lib/aggregate.ts  →  WrappedData  (streaks, gaps, peak, languages, personality, tier)
                 │
   ┌─────────────┼──────────────────┬
   ▼             ▼                  ▼
StoryPlayer   app/og/[username]  sessionStorage
(10 scenes)   (edge, 1200×630)    (client-side warm cache)
```

- **One GraphQL query** per user per year (`lib/github.ts`). Budget: 5,000 points/hour — the cache is what keeps you alive on a viral day.
- **Personality archetypes** (`lib/personality.ts`): Marathoner → Ghost Who Codes → PR Machine → Polyglot → Specialist → Founder → Reviewer → Perfectionist → Consistent One. First match wins.
- **Language colors** come straight from GitHub's API (`node.color` on every Language). `lib/langColors.ts` is only a null-fallback map (linguist values).
- **Counters** (Upstash): `wrapped:total` INCRs once per wrapped generated, `views:{username}` per story view. Read them at `/api/stats` — these are your milestone-post numbers.

## The tier system (the flex layer)

Six ranks by raw contribution count (`lib/tiers.ts` — one file, full design tokens; TierCard, Scene 9, the landing ladder and the OG image all render from it):

| Tier | Range | Rarity | Emblem |
| --- | --- | --- | --- |
| Tutorial | 0–99 | Common | LVL 1 |
| NPC | 100–299 | Common | NPC |
| Side Quest | 300–599 | Rare | XP |
| Certified Dev | 600–1499 | Epic | CERT |
| Main Character | 1500–2999 | Epic | MC |
| Final Boss | 3000+ | Legendary | BOSS |

Each tier carries its own gradient, holo-shimmer colors, accent, glow, emblem watermark and hype line ("You ARE the hard part of someone's year.").

## The premium tier card

`components/ui/TierCard.tsx` — a collectible-grade 3:4 trading card:

- **foil ring** — rainbow conic-gradient border that catches light on tilt
- **double frame** — inner hairline frame with accent corner ticks
- **gloss + texture** — top-down sheen over fine diagonal card-stock lines
- **holo shimmer sweep** + sparkle field scaled by rarity (Common 5 → Legendary 15)
- **pointer-tracked 3D tilt** with a glare streak that follows the cursor
- **holo name strip** under the slam-face tier name, plus a deterministic **serial №** ("№ 04217 · Legendary print")
- all type sized in container queries, so a 1080px render is pixel-identical to the on-screen card

`prefers-reduced-motion` gets a static card. Scene 9 is the tier **reveal**: suspense ("determining your rank…") → the tier name slams in with a ray burst → the card pops. Mid tiers get the retention hook — "X more contributions until {next tier}".

## Download formats (platform-native)

Scene 10's format picker renders each share frame off-screen at **true pixel size** via `html-to-image` (`components/ui/ShareFrame.tsx`):

| Format | Ratio | Pixels | Made for |
| --- | --- | --- | --- |
| **Story** | 9:16 | 1080×1920 | Instagram / Facebook / WhatsApp stories |
| **Post** | 1:1 | 1080×1080 | Instagram / Facebook feed, X (Twitter) |
| **Card** | 3:4 | 1080×1440 | the trading card itself — crisp, zoomable |

Each frame: tier-tinted gradient backdrop, sparkle field, name + handle + slam-face tier name, the card, a stat row, and the branding footer — no upscaling, exact dimensions every time.

## The 10 scenes

1. **Hook** — "Hi {name}." with their heatmap assembling behind everything
2. **Big Number** — count-up (easeOutExpo) + particle burst + "you showed up N days"
3. **Timelapse** — the signature scene: the year lights up day-by-day, months ticking
4. **Streak** — dot-chain motif + the ghost-mode punchline
5. **Peak** — "{Month D}. {N} in one day. What were you building? (Don't answer. We're scared.)"
6. **Rankings** — top-5 leaderboard, #1 gets the crown
7. **Language DNA** — animated donut, official colors, "N% Whatever-That-Was"
8. **Personality** — the archetype card, custom accent per type
9. **Tier Reveal** — suspense → SLAM → the premium holo tier card (the main attraction)
10. **CTA** — share (Web Share API), copy link, format picker + PNG downloads

Navigation: tap (left 30% back / right forward), swipe, arrow keys. Auto-advance (~8–10s per scene) pauses on the first interaction. `prefers-reduced-motion` → no auto-advance, count-ups and timelapse render instantly.

Zero-contribution accounts get the 3-scene "Chapter 1 awaits" variant.

## Share loop

- Paste any `/wrapped/{user}` link anywhere → unfurls the personalized OG card (`app/og/[username]/route.tsx`, edge runtime, pulls the same cached JSON) — with the tier badge + rarity.
- Download buttons render platform-native PNGs client-side via `html-to-image` (see formats above).
- Share text: "My 2026 in code: 1,847 contributions, 67-day streak — Main Character tier, certified The Marathoner. Get yours → {link}"

## Testing the edge cases

| Case | Where | Behavior |
| --- | --- | --- |
| Typo / no such user | `/wrapped/defininitely-not-real` | Friendly "we looked everywhere" + **did-you-mean** chips (GitHub search) — never a stack trace |
| Brand-new account | any user with 0 contributions | "Chapter 1 awaits" 3-scene story |
| Mega accounts | `torvalds`, `gaearon` | Count-up duration clamped at 2s; big numbers use `toLocaleString` everywhere incl. OG |
| Rate limit (403/429) | API | "GitHub is asking us to slow down" — 503, friendly retry state |
| Missing token | any non-demo username | Friendly setup hint + demo link |
| Reload mid-story | — | Always restarts at scene 1 (it's a story, not a dashboard) |
| Slow 3G | — | Skeleton loader, 300px avatar cap, `sessionStorage` client cache |

Mega-account smoke test once your token is set:

```bash
curl -s localhost:3000/api/wrapped/torvalds | jq '.totalContributions, .longestStreak, .personality.title'
```

## Push this repo (60 seconds)

```bash
# inside the unzipped project
git init
git add -A
git commit -m "GHWrapped — your GitHub year, unwrapped"
git branch -M main
git remote add origin https://github.com/Demi-Celestor/gh-wrapped.git
git push -u origin main
```

`.gitignore` already excludes `node_modules`, `.next` and `.env` — it's safe to `git add -A`.

## Deploy (Vercel)

1. Import the repo on Vercel (zero config — the stack is native there).
2. Add env vars: `GITHUB_TOKEN`, `NEXT_PUBLIC_SITE_URL`, and the two `UPSTASH_*` keys (create a free Redis at upstash.com — copy the REST URL + token).
3. Verify: unfurl a link in Discord/WhatsApp, run Lighthouse mobile (target ≥ 90 — the app is text/SVG only besides one 300px avatar, so you should land well above).
4. Ship it: soft-launch to a few group chats, then the big push.

## Honest limitations (they're in the footer, not just this README)

- Private contributions aren't counted without sign-in — "Private contributions not included. Sign-in coming soon."
- The calendar counts activity events, not lines of code — yes, that one commit was 4,000 lines. We don't judge.
- Language stats cover the top 100 most-recently-pushed non-fork repos.
- Bot/fork-heavy accounts can look weird. Acceptable for v1.

## V2 backlog (do NOT build before launch)

OAuth sign-in (private contributions) · battle mode (two usernames side-by-side) · video export via MediaRecorder · team/org wrappeds · sound design · year selector (the API already accepts `?year=YYYY`).
