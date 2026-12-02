/**
 * Battle mode logic: winner math, score breakdown, language compatibility.
 *
 * A battle = two cached wrapped fetches (same data layer as the solo story)
 * + pure scoring on top. Scoring is transparent — every category shows both
 * raw values and who took the point, so the verdict is never a mystery.
 *
 * Categories (1 point each; totals break ties):
 *   contributions, streak, peak day, active days, followers, stars
 *
 * Language compatibility is separate from the score: it's the percentage
 * overlap of the two users' language mixes — "68% compatible".
 */
import type { WrappedData } from "@/types/wrapped";

export interface BattleCategory {
  id: string;
  label: string;
  /** Both raw display values. */
  a: string;
  b: string;
  /** Raw numbers for the win check. */
  aRaw: number;
  bRaw: number;
  /** "a" | "b" | "tie" */
  winner: "a" | "b" | "tie";
}

export interface BattleVerdict {
  a: WrappedData;
  b: WrappedData;
  categories: BattleCategory[];
  scoreA: number;
  scoreB: number;
  /** "a" | "b" | "tie" — categories first, total contributions breaks ties. */
  winner: "a" | "b" | "tie";
  /** Language-mix overlap, 0–100. */
  languageMatchPct: number;
  /** Shared languages (both users have ≥5% share), sorted by overlap. */
  sharedLanguages: { name: string; aPct: number; bPct: number; color: string }[];
}

const fmt = (n: number) => n.toLocaleString("en-US");

export function scoreBattle(a: WrappedData, b: WrappedData): BattleVerdict {
  const mk = (
    id: string,
    label: string,
    aRaw: number,
    bRaw: number,
    fmtV: (n: number) => string = fmt
  ): BattleCategory => ({
    id,
    label,
    aRaw,
    bRaw,
    a: fmtV(aRaw),
    b: fmtV(bRaw),
    winner: aRaw > bRaw ? "a" : bRaw > aRaw ? "b" : "tie",
  });

  const categories: BattleCategory[] = [
    mk("contributions", "contributions", a.totalContributions, b.totalContributions),
    mk("streak", "longest streak", a.longestStreak, b.longestStreak, (n) => `${n}d`),
    mk("peak", "peak day", a.peakDay.count, b.peakDay.count),
    mk("active", "active days", a.activeDays, b.activeDays),
    mk("followers", "followers", a.followers, b.followers),
    mk("stars", "stars", a.totalStars, b.totalStars),
  ];

  const scoreA = categories.filter((c) => c.winner === "a").length;
  const scoreB = categories.filter((c) => c.winner === "b").length;

  let winner: "a" | "b" | "tie";
  if (scoreA !== scoreB) winner = scoreA > scoreB ? "a" : "b";
  else if (a.totalContributions !== b.totalContributions)
    winner = a.totalContributions > b.totalContributions ? "a" : "b";
  else winner = "tie";

  // Language compatibility: sum of min(shareA, shareB) over all languages
  // both users have. 100 = identical mixes.
  const mapA = new Map(a.languages.map((l) => [l.name, l]));
  const mapB = new Map(b.languages.map((l) => [l.name, l]));
  let overlap = 0;
  const shared: { name: string; aPct: number; bPct: number; color: string }[] = [];
  for (const [name, la] of mapA) {
    const lb = mapB.get(name);
    if (!lb) continue;
    overlap += Math.min(la.pct, lb.pct);
    shared.push({ name, aPct: la.pct, bPct: lb.pct, color: la.color || lb.color });
  }
  shared.sort((x, y) => Math.min(y.aPct, y.bPct) - Math.min(x.aPct, x.bPct));

  return {
    a,
    b,
    categories,
    scoreA,
    scoreB,
    winner,
    languageMatchPct: Math.min(100, Math.round(overlap)),
    sharedLanguages: shared.slice(0, 5),
  };
}

/** The shareable battle text. */
export function battleShareText(v: BattleVerdict, url: string): string {
  const w = v.winner === "tie" ? "It's a dead heat" : `@${v.winner === "a" ? v.a.username : v.b.username} takes it`;
  return `${v.a.username} vs ${v.b.username}: ${v.scoreA}–${v.scoreB} — ${w}. ${v.languageMatchPct}% language-compatible. Battle your year → ${url}`;
}
