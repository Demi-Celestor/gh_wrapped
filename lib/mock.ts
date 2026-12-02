/**
 * Deterministic demo data, exercised through the REAL aggregation pipeline
 * (we mock the raw GraphQL response, then aggregate it like any other user).
 *
 * Persona: "Demo Dev" — 1,847 contributions, a 63-day streak, a 24-day
 * ghost-mode gap, peak on March 14. Served at /wrapped/demo and whenever
 * GITHUB_TOKEN isn't configured, so the app is fully previewable offline.
 */
import type { RawUser } from "@/lib/github";

const DAY_MS = 86_400_000;
const DEMO_AVATAR = "https://avatars.githubusercontent.com/u/9919?v=4&s=300";
const DEMO_REPO_AVATAR = "https://avatars.githubusercontent.com/u/9919?v=4&s=40";

/** Tiny seeded PRNG so the demo calendar is identical on every render. */
function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const iso = (ms: number) => new Date(ms).toISOString().slice(0, 10);

export function mockRawUser(year: number): RawUser {
  const rand = mulberry32(year * 7919 + 1);
  const start = Date.UTC(year, 0, 1);
  const dayCount = (Date.UTC(year + 1, 0, 1) - start) / DAY_MS;
  const peakDate = `${year}-03-14`;

  type Day = { date: string; count: number; isPeak: boolean };
  const days: Day[] = [];
  let restRaw = 0;

  for (let i = 0; i < dayCount; i++) {
    const ms = start + i * DAY_MS;
    const date = iso(ms);
    const dow = new Date(ms).getUTCDay();
    if (date === peakDate) {
      days.push({ date, count: 0, isPeak: true }); // peak amount fixed after scaling
      continue;
    }
    let count = 0;
    if (date >= `${year}-06-10` && date <= `${year}-08-11`) {
      // 63-day streak window (Jun 10 – Aug 11 inclusive).
      count = dow === 0 || dow === 6 ? 2 + Math.floor(rand() * 4) : 4 + Math.floor(rand() * 11);
    } else if (date >= `${year}-09-02` && date <= `${year}-09-25`) {
      // 24-day ghost-mode window (Sep 2 – 25 inclusive).
      count = 0;
    } else if (dow === 0 || dow === 6) {
      count = rand() < 0.22 ? 1 + Math.floor(rand() * 4) : 0;
    } else {
      count = rand() < 0.62 ? 1 + Math.floor(rand() * 8) : 0;
    }
    restRaw += count;
    days.push({ date, count, isPeak: false });
  }

  // Scale so the year totals exactly 1,847 contributions with a believable
  // peak (the raw generator undershoots on its own).
  const factor = (1847 - 58) / Math.max(1, restRaw);
  let rest = 0;
  for (const d of days) {
    if (d.isPeak) continue;
    d.count = d.count > 0 ? Math.max(1, Math.round(d.count * factor)) : 0;
    rest += d.count;
  }
  const peak = Math.max(45, 1847 - rest); // guard: never let the peak look absurd
  for (const d of days) if (d.isPeak) d.count = peak;

  // Shape the flat days into GitHub calendar weeks (weeks start on Sunday,
  // padded with boundary days from adjacent years — just like the real API).
  const firstDow = new Date(start).getUTCDay();
  const padded: { date: string; count: number }[] = [];
  for (let i = firstDow; i > 0; i--) {
    padded.push({ date: iso(start - i * DAY_MS), count: 0 });
  }
  padded.push(...days.map((d) => ({ date: d.date, count: d.count })));
  while (padded.length % 7 !== 0) {
    padded.push({ date: iso(start + padded.length * DAY_MS), count: 0 });
  }
  const weeks = [];
  for (let i = 0; i < padded.length; i += 7) {
    weeks.push({ contributionDays: padded.slice(i, i + 7) });
  }

  return {
    login: "demo",
    name: "Demo Dev",
    avatarUrl: DEMO_AVATAR,
    createdAt: "2019-04-02T00:00:00Z",
    followers: { totalCount: 1847 },
    contributionsCollection: {
      totalCommitContributions: 1412,
      totalPullRequestContributions: 218,
      totalPullRequestReviewContributions: 96,
      totalIssueContributions: 74,
      totalRepositoryContributions: 8,
      contributionCalendar: {
        totalContributions: 1847,
        weeks,
      },
      commitContributionsByRepository: [
        {
          contributions: { totalCount: 842 },
          repository: {
            nameWithOwner: "demo/wrapped-ui",
            stargazerCount: 2140,
            primaryLanguage: { name: "TypeScript", color: "#3178c6" },
            owner: { avatarUrl: DEMO_REPO_AVATAR },
          },
        },
        {
          contributions: { totalCount: 386 },
          repository: {
            nameWithOwner: "demo/gitdrift",
            stargazerCount: 763,
            primaryLanguage: { name: "Python", color: "#3572A5" },
            owner: { avatarUrl: DEMO_REPO_AVATAR },
          },
        },
        {
          contributions: { totalCount: 152 },
          repository: {
            nameWithOwner: "demo/shipyard-cli",
            stargazerCount: 408,
            primaryLanguage: { name: "Go", color: "#00ADD8" },
            owner: { avatarUrl: DEMO_REPO_AVATAR },
          },
        },
        {
          contributions: { totalCount: 39 },
          repository: {
            nameWithOwner: "demo/dotfiles",
            stargazerCount: 96,
            primaryLanguage: { name: "Shell", color: "#89e051" },
            owner: { avatarUrl: DEMO_REPO_AVATAR },
          },
        },
        {
          contributions: { totalCount: 28 },
          repository: {
            nameWithOwner: "demo/nanobench",
            stargazerCount: 57,
            primaryLanguage: { name: "Rust", color: "#dea584" },
            owner: { avatarUrl: DEMO_REPO_AVATAR },
          },
        },
      ],
    },
    repositories: {
      nodes: [
        {
          stargazerCount: 2140,
          languages: {
            edges: [
              { size: 8_330_000, node: { name: "TypeScript", color: "#3178c6" } },
            ],
          },
        },
        {
          stargazerCount: 763,
          languages: {
            edges: [{ size: 2_980_000, node: { name: "Python", color: "#3572A5" } }],
          },
        },
        {
          stargazerCount: 408,
          languages: {
            edges: [{ size: 1_230_000, node: { name: "Go", color: "#00ADD8" } }],
          },
        },
        {
          stargazerCount: 96,
          languages: {
            edges: [{ size: 680_000, node: { name: "Shell", color: "#89e051" } }],
          },
        },
        {
          stargazerCount: 57,
          languages: {
            edges: [{ size: 410_000, node: { name: "Rust", color: "#dea584" } }],
          },
        },
      ],
    },
  };
}
