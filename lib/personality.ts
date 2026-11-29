/**
 * Personality archetypes Checked in priority order, first match
 * wins. Each has a title, a one-line roast, and its own accent color.
 */
import type { Personality, WrappedBreakdown, LanguageShare } from "@/types/wrapped";

export interface PersonalityInput {
  totalContributions: number;
  longestStreak: number;
  longestGap: number;
  breakdown: WrappedBreakdown;
  languages: LanguageShare[]; // full list (pre-slice), for polyglot/specialist checks
}

const ARCHETYPES: Record<string, Personality> = {
  marathoner: {
    id: "marathoner",
    title: "The Marathoner",
    description: "You don't take rest days. HR is concerned.",
    accent: "#3fb950",
  },
  ghost: {
    id: "ghost",
    title: "The Ghost Who Codes",
    description: "Vanished for weeks, returned with 40 commits. Iconic.",
    accent: "#a371f7",
  },
  prMachine: {
    id: "pr-machine",
    title: "The PR Machine",
    description: "Why commit when you can open a pull request about it?",
    accent: "#58a6ff",
  },
  polyglot: {
    id: "polyglot",
    title: "The Polyglot",
    description: "TypeScript by day, Rust by night, YAML by accident.",
    accent: "#f778ba",
  },
  specialist: {
    id: "specialist",
    title: "The Specialist",
    description: "One language. One vision. One keyboard worn out.",
    accent: "#ff7b72",
  },
  founder: {
    id: "founder",
    title: "The Founder",
    description: "You start more projects than you finish. Relatable.",
    accent: "#f0883e",
  },
  reviewer: {
    id: "reviewer",
    title: "The Reviewer",
    description: "You approve more than you author. The company rests on your LGTMs.",
    accent: "#d2a8ff",
  },
  perfectionist: {
    id: "perfectionist",
    title: "The Perfectionist",
    description: "You file tickets about your own bugs. Respect.",
    accent: "#e3b341",
  },
  consistent: {
    id: "consistent",
    title: "The Consistent One",
    description: "No drama, no streaks, just steady contributions. Stable as your CI.",
    accent: "#8b949e",
  },
};

/** Priority order per spec — first match wins. */
export function getPersonality(i: PersonalityInput): Personality {
  const { totalContributions: total, longestStreak, longestGap, breakdown, languages } = i;

  if (longestStreak >= 30) return ARCHETYPES.marathoner;
  if (longestGap >= 21) return ARCHETYPES.ghost;
  if (total > 0 && breakdown.prs >= 0.3 * total) return ARCHETYPES.prMachine;
  if (languages.filter((l) => l.pct > 10).length >= 5) return ARCHETYPES.polyglot;
  if (languages.length > 0 && languages[0].pct >= 80) return ARCHETYPES.specialist;
  if (breakdown.newRepos >= 15) return ARCHETYPES.founder;
  if (breakdown.reviews >= 100) return ARCHETYPES.reviewer;
  // "Issues unusually high vs commits": we require a real body of tickets
  // (≥ 25) and an issues-to-commits ratio above 1:4 — noisy enough to be
  // remarkable, strict enough to skip the average bug-filer.
  if (breakdown.issues >= 25 && breakdown.issues > breakdown.commits * 0.25) {
    return ARCHETYPES.perfectionist;
  }
  return ARCHETYPES.consistent;
}
