/**
 * The tier system — the flex layer on top of the personality.
 *
 * Six tiers, ranked by raw contribution count (the number people actually
 * compare). Each carries full design tokens: rarity, gradient, holo colors,
 * emblem and hype copy. TierCard, Scene09, the landing ladder and the OG
 * image all render from THIS file — change it once, the whole app follows.
 *
 * Thresholds (contributions/year, tuned against real GitHub distributions):
 *   0–99      Tutorial       — everyone starts here
 *   100–299   NPC            — warming up
 *   300–599   Side Quest     — clearly in the game
 *   600–1499  Certified Dev  — the solid middle, most users land here
 *   1500–2999 Main Character — top-tier year, screenshot material
 *   3000+     Final Boss     — the 0.1%, full holo treatment
 */
import type { WrappedData } from "@/types/wrapped";

export type TierId = "tutorial" | "npc" | "side-quest" | "certified-dev" | "main-character" | "final-boss";

export interface Tier {
  id: TierId;
  name: string;
  /** Short hype line shown on the card and in the story. */
  tagline: string;
  /** Rarity label — the collectible energy. */
  rarity: string;
  min: number;
  max: number;
  /** Card face gradient (two stops). */
  gradient: [string, string];
  /** Holo shimmer gradient — animated sweep on the card. */
  holo: [string, string, string];
  /** Accent for name, stats, emblem glow. */
  accent: string;
  /** Text color for the tier name on dark. */
  glow: string;
  /** One-word emblem rendered as big type on the card. No emoji */
  emblem: string;
  /** Rarity percent-of-users vibe, used in the reveal line. */
  vibe: string;
}

export const TIERS: Tier[] = [
  {
    id: "tutorial",
    name: "Tutorial",
    tagline: "Every legend starts here.",
    rarity: "Common",
    min: 0,
    max: 99,
    gradient: ["#1f2937", "#0d1117"],
    holo: ["#6e7681", "#8b949e", "#58a6ff"],
    accent: "#8b949e",
    glow: "#c9d1d9",
    emblem: "LVL 1",
    vibe: "we all spawned here once",
  },
  {
    id: "npc",
    name: "NPC",
    tagline: "You exist in the world. Start building.",
    rarity: "Common",
    min: 100,
    max: 299,
    gradient: ["#2d333b", "#161b22"],
    holo: ["#58a6ff", "#8b949e", "#a371f7"],
    accent: "#7ee787",
    glow: "#7ee787",
    emblem: "NPC",
    vibe: "the side character era",
  },
  {
    id: "side-quest",
    name: "Side Quest",
    tagline: "Off the main path, still gaining XP.",
    rarity: "Rare",
    min: 300,
    max: 599,
    gradient: ["#0c2d1a", "#0d1117"],
    holo: ["#3fb950", "#39d353", "#58a6ff"],
    accent: "#3fb950",
    glow: "#39d353",
    emblem: "XP",
    vibe: "quietly dangerous",
  },
  {
    id: "certified-dev",
    name: "Certified Dev",
    tagline: "Certified. Possibly overworked.",
    rarity: "Epic",
    min: 600,
    max: 1499,
    gradient: ["#11224a", "#0d1117"],
    holo: ["#58a6ff", "#a371f7", "#39d353"],
    accent: "#58a6ff",
    glow: "#79c0ff",
    emblem: "CERT",
    vibe: "objectively him/her",
  },
  {
    id: "main-character",
    name: "Main Character",
    tagline: "The story literally revolves around you.",
    rarity: "Epic",
    min: 1500,
    max: 2999,
    gradient: ["#3b1a5e", "#0d1117"],
    holo: ["#a371f7", "#f778ba", "#58a6ff"],
    accent: "#a371f7",
    glow: "#d2a8ff",
    emblem: "MC",
    vibe: "the timeline is yours",
  },
  {
    id: "final-boss",
    name: "Final Boss",
    tagline: "You ARE the hard part of someone's year.",
    rarity: "Legendary",
    min: 3000,
    max: Number.MAX_SAFE_INTEGER,
    gradient: ["#4a1d0f", "#0d1117"],
    holo: ["#f0883e", "#e3b341", "#ff7b72"],
    accent: "#f0883e",
    glow: "#ffa657",
    emblem: "BOSS",
    vibe: "0.1% — absolute unit of a year",
  },
];

export function tierFor(totalContributions: number): Tier {
  return TIERS.find((t) => totalContributions >= t.min && totalContributions <= t.max) ?? TIERS[0];
}

/** Next tier up (null at the top) — powers the "X away from next tier" nudge. */
export function nextTier(totalContributions: number): Tier | null {
  return TIERS.find((t) => t.min > totalContributions) ?? null;
}

/** "Certified The Marathoner" style compound — used in share text + OG. */
export function flexTitle(data: WrappedData): string {
  return `${tierFor(data.totalContributions).name} · ${data.personality.title}`;
}
