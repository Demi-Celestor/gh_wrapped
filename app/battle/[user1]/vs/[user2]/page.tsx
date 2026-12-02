import type { Metadata } from "next";
import BattleClient from "@/components/battle/BattleClient";
import { SITE } from "@/lib/site";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ user1: string; user2: string }>;
}): Promise<Metadata> {
  const { user1, user2 } = await params;
  const title = `${user1} vs ${user2} — battle`;
  const description = `Two GitHub years enter, one leaves. ${user1} vs ${user2}, scored by ${SITE.name}.`;
  const og = `${SITE.url}/og/battle/${user1}/vs/${user2}`;
  return {
    title,
    description,
    openGraph: { title, description, images: [og] },
    twitter: { card: "summary_large_image", title, description, images: [og] },
  };
}

/** /battle/[user1]/vs/[user2] — the battle itself. */
export default async function BattleMatchPage({
  params,
}: {
  params: Promise<{ user1: string; user2: string }>;
}) {
  const { user1, user2 } = await params;
  return <BattleClient mode="match" user1={user1} user2={user2} />;
}
