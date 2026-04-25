import type { Intent } from "@/types";

type CacheEntry<T> = { value: T; expiresAt: number };

const store = new Map<string, CacheEntry<unknown>>();

const DEFAULT_TTL_MS = 5 * 60 * 1000;

/** Intent-keyed scrape results, 6 hour TTL (separate from `store`). */
const scrapeIntentCache = new Map<string, CacheEntry<unknown>>();
const SCRAPE_INTENT_TTL_MS = 6 * 60 * 60 * 1000;

export function cacheGet<T>(key: string): T | undefined {
  const hit = store.get(key);
  if (!hit) return undefined;
  if (Date.now() > hit.expiresAt) {
    store.delete(key);
    return undefined;
  }
  return hit.value as T;
}

export function cacheSet<T>(
  key: string,
  value: T,
  ttlMs: number = DEFAULT_TTL_MS
): void {
  store.set(key, { value, expiresAt: Date.now() + ttlMs });
}

export function cacheDelete(key: string): void {
  store.delete(key);
}

export function cacheClear(): void {
  store.clear();
}

/**
 * Caches the result of `fetchFn` per `intent` for 6 hours.
 * Failed fetches (`null`) are not cached.
 */
export async function getCachedScrape<T>(
  intent: Intent,
  fetchFn: () => Promise<T | null>
): Promise<T | null> {
  const now = Date.now();
  const hit = scrapeIntentCache.get(intent);
  if (hit && now < hit.expiresAt) {
    return hit.value as T;
  }
  const fresh = await fetchFn();
  if (fresh !== null) {
    scrapeIntentCache.set(intent, {
      value: fresh,
      expiresAt: now + SCRAPE_INTENT_TTL_MS,
    });
  }
  return fresh;
}

export function clearScrapeIntentCache(): void {
  scrapeIntentCache.clear();
}
