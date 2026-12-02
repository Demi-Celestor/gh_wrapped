/**
 * The wrapped service: cache → GitHub → aggregate → cache. Used by the API
 * route, the story page's generateMetadata, and (indirectly) the OG route.
 * First request pays; everyone else rides the 24h cache.
 */
import type { WrappedData } from "@/types/wrapped";
import { fetchWrappedRaw, GithubError } from "@/lib/github";
import { aggregate } from "@/lib/aggregate";
import { cacheGet, cacheSet, incrCounter } from "@/lib/cache";
import { mockRawUser } from "@/lib/mock";

const LIVE_TTL_SECONDS = 24 * 60 * 60; // 24h, per spec
const DEMO_TTL_SECONDS = 5 * 60; // demo data is cheap; keep it fresh

// Single-flight: concurrent cold requests (page metadata + client fetch)
// must not trigger duplicate GraphQL calls.
const inflight = new Map<string, Promise<WrappedData>>();

export const DEMO_USERNAME = "demo";

export function isDemo(username: string): boolean {
  return username.toLowerCase() === DEMO_USERNAME;
}

function cacheKey(username: string, year: number): string {
  return `wrapped:${username.toLowerCase()}:${year}`;
}

export async function getWrapped(
  username: string,
  year: number,
  opts: { fresh?: boolean; userToken?: string } = {}
): Promise<WrappedData> {
  // Private (OAuth) fetches bypass every shared cache: the user's token
  // sees private counts that must never leak into the anonymous copy.
  if (opts.userToken) {
    const raw = await fetchWrappedRaw(username, year, opts.userToken);
    const data = aggregate(raw, year);
    data.source = "live";
    data.includesPrivate = true;
    return data;
  }

  const key = cacheKey(username, year);
  const ttl = isDemo(username) ? DEMO_TTL_SECONDS : LIVE_TTL_SECONDS;

  if (!opts.fresh) {
    const cached = await cacheGet<WrappedData>(key);
    if (cached) return cached;
  }

  const existing = inflight.get(key);
  if (existing) return existing;

  const task = (async () => {
    let data: WrappedData;
    if (isDemo(username)) {
      data = aggregate(mockRawUser(year), year);
      data.source = "demo";
    } else {
      const raw = await fetchWrappedRaw(username, year);
      data = aggregate(raw, year);
      data.source = "live";
    }
    await cacheSet(key, data, ttl);
    if (!isDemo(username)) {
      // Milestone counter: one per real wrapped generated (not per view).
      await incrCounter("wrapped:total");
    }
    return data;
  })();

  inflight.set(key, task);
  try {
    return await task;
  } catch (err) {
    // Don't cache failures; just surface the typed error.
    if (err instanceof GithubError) throw err;
    throw new GithubError("unknown", "Something went sideways while talking to GitHub.", 502);
  } finally {
    inflight.delete(key);
  }
}
