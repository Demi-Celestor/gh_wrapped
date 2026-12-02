import type { Metadata } from "next";
import StoryPlayer from "@/components/StoryPlayer";
import { getWrapped } from "@/lib/wrappedService";
import { defaultYear, SITE } from "@/lib/site";

interface PageProps {
  params: Promise<{ username: string }>;
  searchParams: Promise<{ year?: string }>;
}

/** Valid year: 2008..current+1, falling back to the default year. */
function parseYear(param: string | undefined): number {
  const fallback = defaultYear();
  if (!param) return fallback;
  const n = Number.parseInt(param, 10);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(
    new Date().getUTCFullYear() + 1,
    Math.max(2008, n)
  );
}

/**
 * Metadata pulls from the same cached JSON the story uses (per year), so
 * pasting a /wrapped/{user}?year=Y link anywhere unfurls the personalized
 * OG card for THAT year.
 */
export async function generateMetadata({ params, searchParams }: PageProps): Promise<Metadata> {
  const { username } = await params;
  const { year: yearParam } = await searchParams;
  const year = parseYear(yearParam);

  try {
    const data = await getWrapped(username, year);
    const title = `${data.name}'s ${year} in code`;
    const description = `${data.totalContributions.toLocaleString("en-US")} contributions · ${data.longestStreak}-day streak · ${data.languages[0]?.name ?? "code"} · certified ${data.personality.title}`;
    return {
      title,
      description,
      openGraph: {
        title,
        description,
        images: [{ url: `/og/${encodeURIComponent(data.username)}?year=${year}`, width: 1200, height: 630 }],
      },
      twitter: {
        card: "summary_large_image",
        title,
        description,
        images: [`/og/${encodeURIComponent(data.username)}?year=${year}`],
      },
    };
  } catch {
    // Cold GitHub fetch failed or no token — generic branding still unfurls.
    return {
      title: `${username}'s year in code`,
      description: `${SITE.name} — type any GitHub username, get the story of their coding year.`,
    };
  }
}

export default async function WrappedPage({ params, searchParams }: PageProps) {
  const { username } = await params;
  const { year: yearParam } = await searchParams;
  const year = parseYear(yearParam);
  return <StoryPlayer username={username} year={year} />;
}
