'use client';
import { useCallback } from 'react';
import { useAppStore } from '@/lib/store';
import { fetchBrewCasks, fetchBrewFormulas } from '@/lib/brew';
import { fetchAllGithubApps, getStaticGithubApps } from '@/lib/github';
import { clearCache } from '@/lib/cache';
import { getAppsFromDb, saveAppsToDb, DB_CACHE_TTL } from '@/lib/db';
import type { App, SourceType } from '@/lib/types';
import type { GithubSource } from '@/lib/github';

/**
 * Fetch live data from the network (always force-fresh).
 * For GitHub, uses API calls — may be rate-limited.
 */
async function fetchSourceFromNetwork(
  type: SourceType,
  githubRepos: GithubSource[],
  onProgress?: (done: number, total: number) => void,
): Promise<App[]> {
  if (type === 'brew-cask') return fetchBrewCasks(true);
  if (type === 'brew-formula') return fetchBrewFormulas(true);
  // GitHub: try live API, fall back to static list if we get nothing
  const live = await fetchAllGithubApps(githubRepos, true, onProgress);
  return live.length > 0 ? live : getStaticGithubApps(githubRepos);
}

export function useAppLoader() {
  const { sources, githubRepos, setApps, setLoading, setError, setLastRefreshed } = useAppStore();

  /** Hard refresh: bypass both localStorage and DB, re-fetch from network, save to DB. */
  const refresh = useCallback(async (specificSourceId?: string) => {
    setLoading(true);
    setError(null);

    try {
      if (specificSourceId) {
        const source = sources.find(s => s.id === specificSourceId);
        if (!source?.enabled) { setLoading(false); return; }

        // Clear old localStorage cache then fetch fresh
        clearCache(source.type);
        const apps = await fetchSourceFromNetwork(source.type, githubRepos);
        // Persist to DB
        await saveAppsToDb(source.type, apps);

        const currentApps = useAppStore.getState().apps;
        const otherApps = currentApps.filter(a => a.source !== source.type);
        setApps([...otherApps, ...apps]);
      } else {
        const enabledSources = sources.filter(s => s.enabled);
        const results = await Promise.allSettled(
          enabledSources.map(async s => {
            clearCache(s.type);
            const apps = await fetchSourceFromNetwork(s.type, githubRepos);
            await saveAppsToDb(s.type, apps);
            return apps;
          })
        );
        const allApps = results
          .filter((r): r is PromiseFulfilledResult<App[]> => r.status === 'fulfilled')
          .flatMap(r => r.value);
        setApps(allApps);
      }
      setLastRefreshed(Date.now());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load apps');
    } finally {
      setLoading(false);
    }
  }, [sources, githubRepos, setApps, setLoading, setError, setLastRefreshed]);

  /**
   * Initial load — per-source logic:
   *  1. Compute which sources are missing from in-memory state (or whose cache is stale).
   *  2. Try DB for those sources first — display immediately if found.
   *  3. For anything not in DB, fetch from network and save to DB.
   *
   * This avoids the old "bail-out if any apps exist" bug that prevented GitHub
   * apps from ever loading when brew data was already cached in localStorage.
   */
  const loadInitial = useCallback(async () => {
    const state = useAppStore.getState();
    const cacheAge = state.lastRefreshed ? Date.now() - state.lastRefreshed : Infinity;
    const enabledSources = sources.filter(s => s.enabled);

    // Only reload sources that are missing from in-memory state OR whose cache is stale
    const sourcesToLoad = enabledSources.filter(s => {
      const hasApps = state.apps.some(a => a.source === s.type);
      return !hasApps || cacheAge >= DB_CACHE_TTL;
    });

    if (sourcesToLoad.length === 0) return; // every source is fresh in memory

    // Show loading spinner only when there's genuinely nothing to display yet
    if (state.apps.length === 0) setLoading(true);
    setError(null);

    try {
      // ── Step 1: try DB for each source that needs loading ──────────────────
      const dbResults = await Promise.allSettled(
        sourcesToLoad.map(s => getAppsFromDb(s.type))
      );

      const dbApps: App[] = [];
      const missingTypes: SourceType[] = [];

      dbResults.forEach((r, i) => {
        const source = sourcesToLoad[i];
        if (r.status === 'fulfilled' && r.value && r.value.data.length > 0) {
          dbApps.push(...r.value.data);
        } else {
          missingTypes.push(source.type);
        }
      });

      // Merge DB hits with any already-good in-memory apps and show immediately
      if (dbApps.length > 0) {
        const dbTypes = new Set(dbApps.map(a => a.source));
        const merged = [
          ...state.apps.filter(a => !dbTypes.has(a.source)),
          ...dbApps,
        ];
        setApps(merged);
        setLoading(false);
      }

      // ── Step 2: network-fetch sources not found in DB ──────────────────────
      if (missingTypes.length > 0) {
        const networkResults = await Promise.allSettled(
          missingTypes.map(async type => {
            const apps = await fetchSourceFromNetwork(type, githubRepos);
            await saveAppsToDb(type, apps);
            return apps;
          })
        );
        const networkApps = networkResults
          .filter((r): r is PromiseFulfilledResult<App[]> => r.status === 'fulfilled')
          .flatMap(r => r.value);

        if (networkApps.length > 0) {
          // Re-read current state (DB data may already have been merged above)
          const current = useAppStore.getState().apps;
          const freshTypes = new Set(missingTypes);
          const merged = [
            ...current.filter(a => !freshTypes.has(a.source)),
            ...networkApps,
          ];
          setApps(merged);
        }
      }

      setLastRefreshed(Date.now());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load apps');
    } finally {
      setLoading(false);
    }
  }, [sources, githubRepos, setApps, setLoading, setError, setLastRefreshed]);

  return { refresh, loadInitial };
}
