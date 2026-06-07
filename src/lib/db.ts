/**
 * db.ts — SQLite persistence layer (Tauri-only).
 *
 * Two tables:
 *   kv_cache   – bulk JSON blobs keyed by source string
 *   app_detail – per-app detail cache keyed by app id
 *
 * All functions silently return null / do nothing when running outside Tauri
 * (e.g. during Next.js dev-server SSR/static export).
 */
import Database from '@tauri-apps/plugin-sql';
import { isTauri } from './brew-ipc';
import type { App } from './types';
import type { InstalledApp, OutdatedPackage, BrewService } from './brew-ipc';

const DB_URL = 'sqlite:zstore.db';

/** 6 hours — after this the caller should consider the cache stale. */
export const DB_CACHE_TTL = 6 * 60 * 60 * 1000;

// ── Singleton connection ─────────────────────────────────────────────────────

let _db: Database | null = null;

export async function getDb(): Promise<Database | null> {
  if (!isTauri()) return null;
  _db ??= await Database.load(DB_URL);
  return _db;
}

// ── Generic KV helpers ───────────────────────────────────────────────────────

export interface KvEntry<T> {
  data: T;
  updatedAt: number;
}

export async function kvGet<T>(key: string): Promise<KvEntry<T> | null> {
  const db = await getDb();
  if (!db) return null;
  try {
    const rows = await db.select<{ value: string; updated_at: number }[]>(
      'SELECT value, updated_at FROM kv_cache WHERE key = $1',
      [key],
    );
    if (!rows.length) return null;
    return { data: JSON.parse(rows[0].value) as T, updatedAt: rows[0].updated_at };
  } catch {
    return null;
  }
}

export async function kvSet(key: string, value: unknown): Promise<void> {
  const db = await getDb();
  if (!db) return;
  try {
    await db.execute(
      'INSERT OR REPLACE INTO kv_cache (key, value, updated_at) VALUES ($1, $2, $3)',
      [key, JSON.stringify(value), Date.now()],
    );
  } catch {
    // non-fatal — cache write failure should never break the UI
  }
}

// ── App-detail cache ─────────────────────────────────────────────────────────

export async function getAppDetail(id: string): Promise<Record<string, unknown> | null> {
  const db = await getDb();
  if (!db) return null;
  try {
    const rows = await db.select<{ data: string }[]>(
      'SELECT data FROM app_detail WHERE id = $1',
      [id],
    );
    if (!rows.length) return null;
    return JSON.parse(rows[0].data) as Record<string, unknown>;
  } catch {
    return null;
  }
}

export async function saveAppDetail(id: string, data: unknown): Promise<void> {
  const db = await getDb();
  if (!db) return;
  try {
    await db.execute(
      'INSERT OR REPLACE INTO app_detail (id, data, saved_at) VALUES ($1, $2, $3)',
      [id, JSON.stringify(data), Date.now()],
    );
  } catch {
    // non-fatal
  }
}

// ── Convenience wrappers ─────────────────────────────────────────────────────

export const getAppsFromDb = (source: string) =>
  kvGet<App[]>(source);

export const saveAppsToDb = (source: string, apps: App[]) =>
  kvSet(source, apps);

export const getInstalledFromDb = () =>
  kvGet<InstalledApp[]>('installed');

export const saveInstalledToDb = (apps: InstalledApp[]) =>
  kvSet('installed', apps);

export const getOutdatedFromDb = () =>
  kvGet<OutdatedPackage[]>('outdated');

export const saveOutdatedToDb = (pkgs: OutdatedPackage[]) =>
  kvSet('outdated', pkgs);

export const getServicesFromDb = () =>
  kvGet<BrewService[]>('services');

export const saveServicesToDb = (services: BrewService[]) =>
  kvSet('services', services);
