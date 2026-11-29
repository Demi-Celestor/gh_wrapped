/**
 * Two-layer cache: Upstash Redis (production, survives cold starts and
 * multi-region lambdas) with a best-effort in-memory fallback (local dev,
 * single-instance deployments). Plus the Redis counters used for milestones.
 *
 * Keys (per spec):
 *   wrapped:{username}:{year}  → WrappedData, 24h TTL
 *   wrapped:total              → INCR'd once per wrapped generated
 *   views:{username}           → INCR'd per story view
 */
import { Redis } from "@upstash/redis";

const redisUrl = process.env.UPSTASH_REDIS_REST_URL;
const redisToken = process.env.UPSTASH_REDIS_REST_TOKEN;
const redis = redisUrl && redisToken ? new Redis({ url: redisUrl, token: redisToken }) : null;

// In-memory fallback: insertion-ordered map + TTL, capped so a viral burst
// on one instance can't balloon memory.
const MEMORY_MAX_ENTRIES = 500;
const memory = new Map<string, { value: unknown; expires: number }>();

function memoryGet<T>(key: string): T | null {
  const hit = memory.get(key);
  if (!hit) return null;
  if (hit.expires < Date.now()) {
    memory.delete(key);
    return null;
  }
  // refresh insertion order so LRU-ish eviction keeps hot keys
  memory.delete(key);
  memory.set(key, hit);
  return hit.value as T;
}

function memorySet(key: string, value: unknown, ttlSeconds: number): void {
  if (memory.size >= MEMORY_MAX_ENTRIES) {
    const oldest = memory.keys().next().value;
    if (oldest !== undefined) memory.delete(oldest);
  }
  memory.set(key, { value, expires: Date.now() + ttlSeconds * 1000 });
}

export async function cacheGet<T>(key: string): Promise<T | null> {
  if (redis) {
    try {
      const hit = await redis.get<T>(key);
      return hit ?? null;
    } catch {
      // fall through to memory if Upstash hiccups
    }
  }
  return memoryGet<T>(key);
}

export async function cacheSet(key: string, value: unknown, ttlSeconds: number): Promise<void> {
  if (redis) {
    try {
      await redis.set(key, value, { ex: ttlSeconds });
      return;
    } catch {
      // fall through
    }
  }
  memorySet(key, value, ttlSeconds);
}

/** Increment a counter. Returns the new value, or null if Redis isn't configured. */
export async function incrCounter(key: string): Promise<number | null> {
  if (!redis) return null;
  try {
    return await redis.incr(key);
  } catch {
    return null;
  }
}

/** Read a counter. Returns null if Redis isn't configured. */
export async function getCounter(key: string): Promise<number | null> {
  if (!redis) return null;
  try {
    const v = await redis.get<number>(key);
    return typeof v === "number" ? v : null;
  } catch {
    return null;
  }
}

export function cacheBackend(): "upstash" | "memory" {
  return redis ? "upstash" : "memory";
}
