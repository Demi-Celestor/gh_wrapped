/**
 * Client-side sessionStorage cache for repeat visits
 * on slow connections.
 */
import type { WrappedData } from "@/types/wrapped";

function key(username: string, year: number): string {
  return `ghw:${username.toLowerCase()}:${year}`;
}

export function readWrappedCache(username: string, year: number): WrappedData | null {
  try {
    const raw = sessionStorage.getItem(key(username, year));
    return raw ? (JSON.parse(raw) as WrappedData) : null;
  } catch {
    return null; // private mode / quota / SSR — degrade gracefully
  }
}

export function writeWrappedCache(username: string, year: number, data: WrappedData): void {
  try {
    sessionStorage.setItem(key(username, year), JSON.stringify(data));
  } catch {
    // ignore — caching is best-effort
  }
}
