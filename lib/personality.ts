/**
 * Personality archetypes Checked in priority order, first match
 * wins. Each has a title, a one-line roast, and its own accent color.
 * Secondary badges (0–2) are computed independently of the primary
 * archetype — they're the collectible chips revealed on the personality
 * scene and stamped on the POSTER share card.
 */
import type {
  Personality,
  PersonalityBadge,
  WrappedBreakdown,
  LanguageShare,
  DayOfWeekStats,
} from "@/types/wrapped";

export interface PersonalityInput {
  totalContributions: number;
  longestStreak: number;
  longestGap: number;
  breakdown: WrappedBreakdown;
  languages: LanguageShare[]; // full list (pre-slice), for polyglot/specialist checks
  dayOfWeek?: DayOfWeekStats[];
  followers?: number;
  totalStars?: number;
  activeDays?: number;
}

const ARCHETYPES: Record<string, Personality> = {
  marathoner: {
    id: "marathoner",
    title: "The Marathoner",
    description: "You don't take rest days. HR is concerned.",
    accent: "#3fb950",
    badges: [],
  },
  ghost: {
    id: "ghost",
    title: "The Ghost Who Codes",
    description: "Vanished for weeks, returned with 40 commits. Iconic.",
    accent: "#a371f7",
    badges: [],
  },
  prMachine: {
    id: "pr-machine",
    title: "The PR Machine",
    description: "Why commit when you can open a pull request about it?",
    accent: "#58a6ff",
    badges: [],
  },
  polyglot: {
    id: "polyglot",
    title: "The Polyglot",
    description: "TypeScript by day, Rust by night, YAML by accident.",
    accent: "#f778ba",
    badges: [],
  },
  specialist: {
    id: "specialist",
    title: "The Specialist",
    description: "One language. One vision. One keyboard worn out.",
    accent: "#ff7b72",
    badges: [],
  },
  founder: {
    id: "founder",
    title: "The Founder",
    description: "You start more projects than you finish. Relatable.",
    accent: "#f0883e",
    badges: [],
  },
  reviewer: {
    id: "reviewer",
    title: "The Reviewer",
    description: "You approve more than you author. The company rests on your LGTMs.",
    accent: "#d2a8ff",
    badges: [],
  },
  perfectionist: {
    id: "perfectionist",
    title: "The Perfectionist",
    description: "You file tickets about your own bugs. Respect.",
    accent: "#e3b341",
    badges: [],
  },
  consistent: {
    id: "consistent",
    title: "The Consistent One",
    description: "No drama, no streaks, just steady contributions. Stable as your CI.",
    accent: "#8b949e",
    badges: [],
  },
};

/** Secondary badge candidates — checked in order, max 2 awarded. */
function computeBadges(i: PersonalityInput): PersonalityBadge[] {
  const badges: PersonalityBadge[] = [];
  const { totalContributions: total, breakdown, languages, dayOfWeek, followers, totalStars, longestStreak } = i;

  if (badges.length < 2 && longestStreak >= 14) {
    badges.push({ id: "streaker", label: "Streaker", detail: `${longestStreak}-day unbroken run` });
  }
  if (badges.length < 2 && total > 0 && breakdown.reviews >= 50) {
    badges.push({ id: "lgtm", label: "Serial LGTM", detail: `${breakdown.reviews} reviews shipped` });
  }
  if (badges.length < 2 && (totalStars ?? 0) >= 1000) {
    badges.push({ id: "starred", label: "Star Magnet", detail: `${(totalStars ?? 0).toLocaleString("en-US")} stars earned` });
  }
  if (badges.length < 2 && (followers ?? 0) >= 1000) {
    badges.push({ id: "watched", label: "Watched", detail: `${(followers ?? 0).toLocaleString("en-US")} followers` });
  }
  if (badges.length < 2 && (languages.filter((l) => l.pct > 10).length >= 4)) {
    badges.push({ id: "multilingual", label: "Multilingual", detail: `${languages.filter((l) => l.pct > 10).length} languages ≥ 10%` });
  }
  if (badges.length < 2 && total >= 2000) {
    badges.push({ id: "2000-club", label: "2000 Club", detail: `${total.toLocaleString("en-US")} contributions this year` });
  }
  const weekend = dayOfWeek ? dayOfWeek[5].pct + dayOfWeek[6].pct : 0;
  if (badges.length < 2 && weekend >= 35) {
    badges.push({ id: "weekend-warrior", label: "Weekend Warrior", detail: `${weekend}% of contributions on Sat/Sun` });
  }
  if (badges.length < 2 && total > 0 && breakdown.issues >= 30) {
    badges.push({ id: "bug-hunter", label: "Bug Hunter", detail: `${breakdown.issues} issues filed` });
  }
  return badges.slice(0, 2);
}

/** Priority order — first match wins. */
export function getPersonality(i: PersonalityInput): Personality {
  const { totalContributions: total, longestStreak, longestGap, breakdown, languages } = i;

  let base: Personality;
  if (longestStreak >= 30) base = ARCHETYPES.marathoner;
  else if (longestGap >= 21) base = ARCHETYPES.ghost;
  else if (total > 0 && breakdown.prs >= 0.3 * total) base = ARCHETYPES.prMachine;
  else if (languages.filter((l) => l.pct > 10).length >= 5) base = ARCHETYPES.polyglot;
  else if (languages.length > 0 && languages[0].pct >= 80) base = ARCHETYPES.specialist;
  else if (breakdown.newRepos >= 15) base = ARCHETYPES.founder;
  else if (breakdown.reviews >= 100) base = ARCHETYPES.reviewer;
  // "Issues unusually high vs commits": we require a real body of tickets
  // (≥ 25) and an issues-to-commits ratio above 1:4 — noisy enough to be
  // remarkable, strict enough to skip the average bug-filer.
  else if (breakdown.issues >= 25 && breakdown.issues > breakdown.commits * 0.25) {
    base = ARCHETYPES.perfectionist;
  } else base = ARCHETYPES.consistent;

  return { ...base, badges: computeBadges(i) };
}
