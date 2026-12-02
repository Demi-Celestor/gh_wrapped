import type { Metadata } from "next";
import { Suspense } from "react";
import BattleClient from "@/components/battle/BattleClient";
import { SITE } from "@/lib/site";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Battle Mode",
  description: `Two developers. One year. Zero mercy — ${SITE.name} battle mode.`,
};

/**
 * /battle — the entry form (also receives ?challenge=you prefill from a
 * solo story's "Challenge a friend" CTA). /battle/[user1]/vs/[user2] is the
 * battle itself.
 */
export default function BattleEntryPage() {
  return (
    <Suspense fallback={null}>
      <BattleClient mode="entry" />
    </Suspense>
  );
}
