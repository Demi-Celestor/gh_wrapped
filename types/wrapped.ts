/**
 * The single shape every scene renders from.
 * Computed once server-side in lib/aggregate.ts, cached, shipped to the client.
 */
export interface WrappedBreakdown {
  commits: number;
  prs: number;
  reviews: number;
  issues: number;
  newRepos: number;
}

export interface CalendarDay {
  date: string; // "YYYY-MM-DD"
  count: number;
}

export interface TopRepo {
  name: string;
  owner: string;
  avatar: string;
  count: number;
  stars: number;
  language: string;
  color: string;
}

export interface LanguageShare {
  name: string;
  color: string;
  pct: number; // whole numbers, sums to ~100 across all languages
}

export interface Personality {
  id: string;
  title: string;
  description: string;
  accent: string;
}

export interface WrappedData {
  username: string;
  name: string;
  avatarUrl: string;
  year: number;
  totalContributions: number;
  perWeekAvg: number;
  perDayAvg: number;
  breakdown: WrappedBreakdown;
  calendar: CalendarDay[]; // flattened, GitHub-heatmap shaped (~371 days)
  longestStreak: number;
  longestGap: number; // "ghost mode"
  peakDay: { date: string; count: number };
  activeDays: number; // days with count > 0
  topRepos: TopRepo[]; // top 5
  languages: LanguageShare[]; // top 5 by bytes
  personality: Personality;

  // Extras (not part of the v1 spec shape, but useful and harmless):
  source?: "live" | "demo"; // demo = mock data shown when no GITHUB_TOKEN is set
  generatedAt: string; // ISO timestamp of the underlying GitHub fetch
  /** Rank tier (Tutorial → Final Boss) — derived from totalContributions. */
  tierId: string;
}
