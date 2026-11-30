import type { WrappedData } from "@/types/wrapped";
import { tierFor } from "@/lib/tiers";

/**
 * Site-wide constants + branding. The author identity is baked in — every
 * card, OG image and footer reads "by Estiak Ahmed" with a link to the
 * GitHub profile. Env vars can still override the site URL for deploys.
 */
export const SITE = {
  name: "GHWrapped",
  tagline: "Your GitHub year, unwrapped.",
  /** The maker — stamped on every share card, OG image and footer. */
  author: "Estiak Ahmed",
  github: "https://github.com/Demi-Celestor",
  githubHandle: "@Demi-Celestor",
  handle: process.env.NEXT_PUBLIC_SITE_HANDLE || "@Demi-Celestor",
  url:
    process.env.NEXT_PUBLIC_SITE_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : "https://gh-wrapped-five.vercel.app"),
} as const;

/**
 * The year being wrapped: the current year, except in January when people
 * obviously mean the year that just ended.
 */
export function defaultYear(): number {
  const now = new Date();
  return now.getUTCMonth() === 0 ? now.getUTCFullYear() - 1 : now.getUTCFullYear();
}

/** Fake-but-fun loading copy, shared by the landing overlay and story skeleton. */
export const LOADING_MESSAGES: string[] = [
  "analyzing commits…",
  "counting your 371 little squares…",
  "judging your streaks (lovingly)…",
  "measuring your ghost mode…",
  "determining your rank…",
  "forging your trading card…",
  "rendering your year…",
];

/** The pre-written share text — with the tier flex. */
export function shareText(data: WrappedData, url: string): string {
  return `My ${data.year} in code: ${data.totalContributions.toLocaleString("en-US")} contributions, ${data.longestStreak}-day streak — ${tierFor(data.totalContributions).name} tier, certified ${data.personality.title}. Get yours → ${url}`;
}
