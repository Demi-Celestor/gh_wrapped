/**
 * Server-side aggregation: turns the raw GraphQL response into the WrappedData
 * shape every scene renders from. Computed ONCE per user per year, then cached.
 */
import type {
  CalendarDay,
  DayOfWeekStats,
  LanguageShare,
  TopRepo,
  WrappedData,
} from "@/types/wrapped";
import type { RawUser } from "@/lib/github";
import { langColor } from "@/lib/langColors";
import { getPersonality } from "@/lib/personality";
import { tierFor } from "@/lib/tiers";

const DAY_MS = 86_400_000;

function daysInYear(year: number): number {
  return (Date.UTC(year + 1, 0, 1) - Date.UTC(year, 0, 1)) / DAY_MS;
}

export function aggregate(raw: RawUser, year: number): WrappedData {
  const cc = raw.contributionsCollection;

  // Flattened calendar (~371 cells, GitHub heatmap shape — includes boundary
  // padding days from adjacent years, exactly like github.com's own heatmap).
  const calendar: CalendarDay[] = cc.contributionCalendar.weeks.flatMap((w) =>
    w.contributionDays.map((d) => ({ date: d.date, count: d.count }))
  );

  // Stats only count days INSIDE the requested year (padding days are noise).
  const yearStr = String(year);
  const inYear = calendar.filter((d) => d.date.startsWith(yearStr));

  // Streak / gap: scan for consecutive runs of active (count > 0) and
  // inactive (count === 0) days.
  let longestStreak = 0;
  let longestGap = 0;
  let curStreak = 0;
  let curGap = 0;
  for (const d of inYear) {
    if (d.count > 0) {
      curStreak += 1;
      curGap = 0;
      if (curStreak > longestStreak) longestStreak = curStreak;
    } else {
      curGap += 1;
      curStreak = 0;
      if (curGap > longestGap) longestGap = curGap;
    }
  }

  // Peak day: max by count, tie-break by earlier date (calendar is
  // date-ordered, so strict > keeps the earlier one).
  let peakDay = { date: `${yearStr}-01-01`, count: 0 };
  let activeDays = 0;
  for (const d of inYear) {
    if (d.count > peakDay.count) peakDay = { date: d.date, count: d.count };
    if (d.count > 0) activeDays += 1;
  }

  // ── Day-of-week distribution (Mon-first) + busiest month ──
  const DOW_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const dowCounts = [0, 0, 0, 0, 0, 0, 0]; // Mon..Sun
  const monthCounts = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
  for (const d of inYear) {
    // getUTCDay(): 0=Sun..6=Sat → convert to Mon-first index
    const jsDow = new Date(d.date + "T00:00:00Z").getUTCDay();
    dowCounts[(jsDow + 6) % 7] += d.count;
    monthCounts[Number(d.date.slice(5, 7)) - 1] += d.count;
  }
  const dowTotal = dowCounts.reduce((a, b) => a + b, 0);
  const dayOfWeek: DayOfWeekStats[] = DOW_LABELS.map((label, i) => ({
    label,
    count: dowCounts[i],
    pct: dowTotal > 0 ? Math.round((dowCounts[i] / dowTotal) * 100) : 0,
  }));
  const busiestMonth = monthCounts.indexOf(Math.max(...monthCounts));

  // Work style: weekend share vs weekday share of contributions.
  const weekendPct =
    dowTotal > 0 ? Math.round(((dowCounts[5] + dowCounts[6]) / dowTotal) * 100) : 0;
  const workStyle: WrappedData["workStyle"] =
    weekendPct >= 33 ? "weekend-warrior" : weekendPct >= 22 ? "everyday" : "corporate";

  // Total stars across the user's own non-fork repos (the 100-repo slice).
  const totalStars = (raw.repositories?.nodes ?? []).reduce(
    (a, repo) => a + (repo?.stargazerCount ?? 0),
    0
  );

  // Languages: sum bytes per language across their non-fork, most-recently-
  // pushed repos (top 100 — the query's honest ceiling). Official GitHub
  // colors straight from the API; langColors.ts only fills rare nulls.
  const totals = new Map<string, { bytes: number; color: string }>();
  for (const repo of raw.repositories?.nodes ?? []) {
    for (const edge of repo?.languages?.edges ?? []) {
      if (!edge?.node) continue;
      const entry = totals.get(edge.node.name) ?? {
        bytes: 0,
        color: edge.node.color ?? langColor(edge.node.name),
      };
      entry.bytes += edge.size;
      totals.set(edge.node.name, entry);
    }
  }

  const totalBytes = [...totals.values()].reduce((a, v) => a + v.bytes, 0);
  let allLanguages: LanguageShare[] = [];
  if (totalBytes > 0) {
    allLanguages = [...totals.entries()]
      .map(([name, v]) => ({
        name,
        color: v.color || langColor(name),
        pct: Math.round((v.bytes / totalBytes) * 100),
      }))
      .sort((a, b) => b.pct - a.pct || a.name.localeCompare(b.name));
    // Fix rounding drift so percentages sum to exactly 100:
    // dump the remainder onto the biggest bucket.
    const diff = 100 - allLanguages.reduce((a, l) => a + l.pct, 0);
    allLanguages[0].pct += diff;
  }

  const totalContributions = cc.contributionCalendar.totalContributions;
  const breakdown = {
    commits: cc.totalCommitContributions,
    prs: cc.totalPullRequestContributions,
    reviews: cc.totalPullRequestReviewContributions,
    issues: cc.totalIssueContributions,
    newRepos: cc.totalRepositoryContributions,
  };

  // Personality is picked from the FULL language list (pre-slice) so the
  // polyglot check sees every language, not just the top 5.
  const personality = getPersonality({
    totalContributions,
    longestStreak,
    longestGap,
    breakdown,
    languages: allLanguages,
    dayOfWeek,
    followers: raw.followers.totalCount,
    totalStars,
  });

  // Top 5 repos by this year's commit count.
  const topRepos: TopRepo[] = (cc.commitContributionsByRepository ?? [])
    .map((r) => ({ repo: r.repository, count: r.contributions.totalCount }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5)
    .map(({ repo, count }) => {
      const [owner, name] = repo.nameWithOwner.split("/");
      return {
        name: name ?? repo.nameWithOwner,
        owner: owner ?? "",
        avatar: repo.owner.avatarUrl,
        count,
        stars: repo.stargazerCount,
        language: repo.primaryLanguage?.name ?? "—",
        color: repo.primaryLanguage?.color || langColor(repo.primaryLanguage?.name),
      };
    });

  return {
    username: raw.login,
    name: raw.name || raw.login,
    avatarUrl: raw.avatarUrl,
    year,
    totalContributions,
    perWeekAvg: totalContributions / 52,
    perDayAvg: totalContributions / daysInYear(year),
    breakdown,
    calendar,
    longestStreak,
    longestGap,
    peakDay,
    activeDays,
    topRepos,
    languages: allLanguages.slice(0, 5),
    personality,
    dayOfWeek,
    busiestMonth,
    totalStars,
    followers: raw.followers.totalCount,
    workStyle,
    generatedAt: new Date().toISOString(),
    tierId: tierFor(totalContributions).id,
  };
}
