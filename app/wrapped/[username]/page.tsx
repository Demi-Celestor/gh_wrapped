import type { Metadata } from "next";
import StoryPlayer from "@/components/StoryPlayer";
import { getWrapped } from "@/lib/wrappedService";
import { defaultYear, SITE } from "@/lib/site";

interface PageProps {
  params: Promise<{ username: string }>;
}

/**
 * Metadata pulls from the same cached JSON the story uses, so pasting a
 * /wrapped/{user} link anywhere unfurls the personalized OG card
 * (rendered server-side by app/og/[username]/route.tsx).
 */
export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { username } = await params;
  const year = defaultYear();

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

export default async function WrappedPage({ params }: PageProps) {
  const { username } = await params;
  return <StoryPlayer username={username} />;
}
