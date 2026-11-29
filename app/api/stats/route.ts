import { NextResponse } from "next/server";
import { cacheBackend, getCounter } from "@/lib/cache";

export const dynamic = "force-dynamic";

/**
 * Milestone numbers for build-in-public posts:
 *   wrapped:total — how many wrappeds have been generated
 *   views:{username} — per-user story views (only Redis knows the tail)
 */
export async function GET() {
  const wrappedTotal = await getCounter("wrapped:total");
  return NextResponse.json({
    backend: cacheBackend(),
    wrappedTotal: wrappedTotal ?? null, // null until Upstash is configured
    note:
      wrappedTotal === null
        ? "Configure UPSTASH_REDIS_REST_URL / _TOKEN to enable counters."
        : "Counters are served from Upstash Redis.",
  });
}
