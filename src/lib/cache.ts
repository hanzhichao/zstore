import type { CacheEntry } from './types';

const CACHE_TTL = 6 * 60 * 60 * 1000; // 6 hours

export function getCached(key: string): unknown {
  try {
    const raw = localStorage.getItem(`zstore_cache_${key}`);
    if (!raw) return null;
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
    const entry: CacheEntry<unknown> = JSON.parse(raw);
    if (Date.now() - entry.timestamp > CACHE_TTL) {
      localStorage.removeItem(`zstore_cache_${key}`);
      return null;
    }
    return entry.data;
  } catch {
    return null;
  }
}

export function setCache(key: string, data: unknown): void {
  try {
    const entry: CacheEntry<unknown> = { data, timestamp: Date.now() };
    localStorage.setItem(`zstore_cache_${key}`, JSON.stringify(entry));
  } catch {
    // storage full or unavailable
  }
}

export function clearCache(key?: string): void {
  if (key) {
    localStorage.removeItem(`zstore_cache_${key}`);
  } else {
    const keys = Object.keys(localStorage).filter(k => k.startsWith('zstore_cache_'));
    for (const k of keys) localStorage.removeItem(k);
  }
}
