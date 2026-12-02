# Changelog — GHWrapped Final Launch Edition

Everything that changed vs. the deployed repository (`05834da` — "Fix contribution calendar query"). Your GraphQL alias fix (`count: contributionCount`) is preserved verbatim in `lib/github.ts`.

## New features

### Battle mode (headline)
- **`lib/battle.ts`** — pure scoring engine: 6 categories (contributions, streak, peak day, active days, followers, stars), 1 point each; totals break ties; language-compatibility = Σ min(shareA, shareB); share-text builder.
- **`app/battle/page.tsx`** — entry form, receives `?challenge=you` prefill from solo stories.
- **`app/battle/[user1]/vs/[user2]/page.tsx`** — the match page with per-battle metadata.
- **`components/battle/BattleClient.tsx`** — 5 auto-advancing stages: VS intro (avatars slam in), numbers duel (both count up, winner glows), undercard duels, language compatibility %, final verdict with score breakdown + confetti + share. Sound cues on every stage.
- **`app/og/battle/[user1]/vs/[user2]/route.tsx`** — dedicated battle OG card (1200×630), scores + verdict server-side.
- "Challenge a friend — battle mode" CTA added to the final scene of every solo story.

### Sound design (procedural, zero audio files)
- **`lib/sound.ts`** — Web Audio singleton: pad swell, count-up ticks (rate-limited), whoosh transitions, slam, chime, lo-fi beat (oscillator kick/hat/bass at 76 BPM). Autoplay-safe (context created on first tap), mute persisted (`ghw:muted`), full no-op when muted.
- Mute button in the story + battle headers; CountUp plays ticks; StoryPlayer fires whoosh/chime/blip cues per scene.

### New scenes (story is now 12 scenes)
- **`components/scenes/SceneRhythm.tsx`** — Mon–Sun bar chart, weekend/weekday coloring, "weekend warrior / corporate hours / everyday coder" verdict from new `workStyle` field.
- **`components/scenes/SceneSpotlight.tsx`** — total stars + followers ("X people watch you code"), count-ups with glow.
- Timelapse now highlights the **hottest month** in gold ("hottest month" chip + scale + glow) as it passes.
- Personality scene now reveals up to **two secondary collectible badges** (Streaker, Serial LGTM, Star Magnet, Watched, Multilingual, 2000 Club, Weekend Warrior, Bug Hunter — first two qualifying).

### Share cards: 3 layouts × 4 formats at 2×
- **`components/ui/ShareFrame.tsx`** rewritten: MINIMAL (big number + personality), POSTER (stats grid + badges — most shareable, also the new OG default), TERMINAL (retro ASCII panel with block-char language bars and blinking cursor).
- Formats: Story 1080×1920 · Post 1080×1080 · **Portrait 4:5 1080×1350 (IG/WhatsApp status)** · Card 1080×1440 — all captured at `pixelRatio: 2` (e.g. portrait → 2160×2700).
- Scene 12 rebuilt: layout picker + format picker + live scaled preview + Copy text button + confetti + chime on save.

### Year selector
- Dropdown on the landing form (current year + 3 prior), `?year=` plumbed through: form submit → story page → StoryPlayer → sessionStorage key → API (already supported) → per-user `generateMetadata` → OG routes (both solo + battle).

### GitHub OAuth (optional unlock)
- **`app/api/auth/github/route.ts`** — authorize redirect with HMAC-signed, 10-min state (no session storage).
- **`app/api/auth/github/callback/route.ts`** — state verification, code→token exchange, **1-hour httpOnly cookie**, no long-term storage.
- **`app/api/auth/signout/route.ts`** — cookie clear.
- **`app/auth/page.tsx`** — sign-in UI; graceful "runs perfectly on public data" when unconfigured (probes the start route).
- **`app/api/wrapped/[username]/route.ts`** — when the visitor's token cookie matches the requested username, fetches use their token (private counts) and the response is `Cache-Control: private, no-store`; **`lib/wrappedService.ts`** bypasses ALL shared caches for OAuth fetches so private data never leaks into the public copy.
- New `includesPrivate` flag on `WrappedData`.

### Landing redesign (one screen)
- **`components/HeatmapBackdrop.tsx`** — 52×7 seeded heatmap assembling in slow waves behind the hero (mask-faded, static under reduced motion).
- **`components/LiveCounter.tsx`** — "N wrappeds generated this season" from `/api/stats` (Upstash INCR); hides itself when the counter is unavailable/zero.
- Famous-dev quick-try chips (torvalds, gaearon, sindresorhus, antfu, yyx990803, kentcdodds) with avatars.
- Battle-mode entry card; tier ladder replaced by the cleaner single-screen layout.

## Design system (the vibe overhaul)
- **`app/globals.css`** — new `.ghw-mesh` (animated per-scene mesh gradient via `--mesh-a/b`), `.ghw-grain` (film grain), `.ghw-num-glow`, `.ghw-ripple`, `.ghw-confetti-piece`, progress-bar shimmer; all disabled under `prefers-reduced-motion`.
- **`components/ui/FX.tsx`** — MeshStage, FilmGrain, spawnRipple (tap ripples on every CTA button), confettiBurst, useRipple.
- **StoryPlayer** — mesh + grain layers, per-scene palette map (12 identities), personality accent colors the entire chrome (progress bars, glow) on its scenes, transitions upgraded to slide+scale+**blur** springs, segmented progress bars now accent-gradient colored, mute button, sound arming on first tap.
- Loading states now show a **real fetch-step sequence** ("fetching contributions… reading repositories… crunching languages… forging your card…") with a working progress bar (both landing overlay and story skeleton).

## Data layer
- `types/wrapped.ts` — added `dayOfWeek[]`, `busiestMonth`, `totalStars`, `followers`, `workStyle`, `PersonalityBadge[]`, `includesPrivate`.
- `lib/aggregate.ts` — day-of-week distribution (Mon-first), busiest month, weekend-share work-style classification, total stars across the 100-repo slice, followers passthrough.
- `lib/github.ts` — GraphQL query now fetches `stargazerCount` on repo nodes; `fetchWrappedRaw` accepts a user token (OAuth).
- `lib/personality.ts` — `getPersonality` input extended (dayOfWeek, followers, totalStars); new `computeBadges` (max 2).
- `lib/mock.ts` — demo repo nodes carry `stargazerCount`; demo followers already existed.

## Fixes & robustness
- **`components/UsernameForm.tsx`** — year selector, debounce-prefetch (600ms after typing settles, warms API + sessionStorage), real fetch steps in the overlay, `?year=` on navigation.
- OG routes accept + validate `?year=` (clamped 2008..current+1).
- Sitemap includes `/battle`.
- `app/apple-icon.svg` added (180×180 apple-touch icon, matching the existing icon).
- OAuth helpers extracted to `lib/oauth.ts` (Next.js forbids extra exports from route files).

## Verified in this build (all passing)
- `tsc --noEmit` clean · `next build` clean (8 static pages).
- Full 12-scene demo story in-browser: zero console errors, Rhythm + Spotlight + busiest-month + badges all render.
- Poster/4:5 download → `ghwrapped-demo-2025-main-character-poster-portrait.png` (~3MB, 2× = 2160×2700); Terminal layout renders (terminal chrome + block bars).
- Battle math unit-checked: 3–3 categories → tie broken by totals → correct winner; 60% language match; share text well-formed.
- Battle error path (no token) → friendly "The battle never started" card.
- Solo OG (1200×630) + Battle OG (1200×630) render; auth page degrades cleanly.
- Mute persists across reloads (`localStorage ghw:muted`).
- Edge cases: invalid username (400), `?year=1999` clamps to 2008, not-found → token_missing friendly message in this environment.
