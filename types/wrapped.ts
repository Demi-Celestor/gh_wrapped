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
  /** Secondary archetype badges (0–2) — collectible-style chips. */
  badges: PersonalityBadge[];
}

export interface PersonalityBadge {
  id: string;
  label: string;
  /** One-line justification shown under the chip ("100+ PRs shipped"). */
  detail: string;
}

/** Mon–Sun activity distribution, counts + pct of the year's total. */
export interface DayOfWeekStats {
  label: string; // "Mon"
  count: number;
  pct: number; // whole % of total contributions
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

  // Launch-edition extras:
  dayOfWeek: DayOfWeekStats[]; // Mon..Sun, ordered
  /** Index (0=Jan) of the month with the most contributions this year. */
  busiestMonth: number;
  /** Total stars across the user's own non-fork repos (from the 100-repo slice). */
  totalStars: number;
  followers: number;
  /** "weekend warrior" vs "corporate hours" vs "everyday coder" — from dayOfWeek. */
  workStyle: "weekend-warrior" | "corporate" | "everyday";

  // Extras (not part of the v1 spec shape, but useful and harmless):
  source?: "live" | "demo"; // demo = mock data shown when no GITHUB_TOKEN is set
  generatedAt: string; // ISO timestamp of the underlying GitHub fetch
  /** Rank tier (Tutorial → Final Boss) — derived from totalContributions. */
  tierId: string;
  /** True when fetched with the visitor's own OAuth token (private counts in). */
  includesPrivate?: boolean;
}
