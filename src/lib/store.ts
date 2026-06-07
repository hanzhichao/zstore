import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { App, Category, Source, ViewMode, Space, BrewView } from './types';
import type { GithubSource } from './github';
import type { InstalledApp, BrewService, OutdatedPackage } from './brew-ipc';
import { DEFAULT_CATEGORIES } from './categories';
import { CURATED_GITHUB_APPS } from './github-apps';
import { getStaticGithubApps } from './github';
import { getCached } from './cache';

/**
 * Synchronously build the initial app list so the first render has data immediately.
 * - Brew: read from localStorage cache (fast, no network)
 * - GitHub: use static curated list (no API calls needed for basic display)
 */
function getInitialApps(): App[] {
  const github = getStaticGithubApps(CURATED_GITHUB_APPS);
  if (typeof window === 'undefined') return github;
  try {
    const casks    = getCached('brew-cask')    as App[] | null;
    const formulas = getCached('brew-formula') as App[] | null;
    return [...(casks ?? []), ...(formulas ?? []), ...github];
  } catch {
    return github;
  }
}

interface AppStoreState {
  // Data
  apps: App[];
  categories: Category[];
  sources: Source[];
  favorites: string[];
  githubRepos: GithubSource[];

  // Installed / services (loaded at runtime, not persisted)
  installedApps: InstalledApp[];
  outdatedPackages: OutdatedPackage[];
  services: BrewService[];

  // UI state
  space: Space;
  brewView: BrewView;
  searchQuery: string;
  selectedCategory: string | null;
  viewMode: ViewMode;
  selectedAppId: string | null;   // for detail panel
  loading: boolean;
  servicesLoading: boolean;
  error: string | null;
  lastRefreshed: number | null;

  // ── Actions ──
  setApps: (apps: App[]) => void;
  setLoading: (loading: boolean) => void;
  setServicesLoading: (l: boolean) => void;
  setError: (error: string | null) => void;
  setSearchQuery: (query: string) => void;
  setSelectedCategory: (category: string | null) => void;
  setViewMode: (mode: ViewMode) => void;
  setSpace: (space: Space) => void;
  setBrewView: (view: BrewView) => void;
  setSelectedAppId: (id: string | null) => void;
  toggleFavorite: (appId: string) => void;
  isFavorite: (appId: string) => boolean;
  setCategories: (categories: Category[]) => void;
  addCategory: (category: Category) => void;
  updateCategory: (id: string, updates: Partial<Category>) => void;
  deleteCategory: (id: string) => void;
  setSources: (sources: Source[]) => void;
  toggleSource: (sourceId: string) => void;
  addGithubRepo: (repo: GithubSource) => void;
  removeGithubRepo: (repoSlug: string) => void;
  setLastRefreshed: (ts: number) => void;
  setInstalledApps: (apps: InstalledApp[]) => void;
  setOutdatedPackages: (pkgs: OutdatedPackage[]) => void;
  setServices: (services: BrewService[]) => void;

  // ── Derived ──
  filteredApps: () => App[];
  getApp: (id: string) => App | undefined;
  isInstalled: (app: App) => boolean;
  isOutdated: (app: App) => boolean;
  installedVersion: (app: App) => string | null;
}

const DEFAULT_SOURCES: Source[] = [
  { id: 'brew-cask',    type: 'brew-cask',    name: 'Homebrew Casks',    enabled: true },
  { id: 'brew-formula', type: 'brew-formula', name: 'Homebrew Formulas', enabled: true },
  { id: 'github',       type: 'github',       name: 'GitHub Releases',   enabled: true },
];

export const useAppStore = create<AppStoreState>()(
  persist(
    (set, get) => ({
      apps: getInitialApps(),
      categories: DEFAULT_CATEGORIES,
      sources: DEFAULT_SOURCES,
      favorites: [],
      githubRepos: CURATED_GITHUB_APPS,
      installedApps: [],
      outdatedPackages: [],
      services: [],
      space: 'brew',
      brewView: 'store',
      searchQuery: '',
      selectedCategory: null,
      viewMode: 'card',
      selectedAppId: null,
      loading: false,
      servicesLoading: false,
      error: null,
      lastRefreshed: null,

      setApps: (apps) => { set({ apps }); },
      setLoading: (loading) => { set({ loading }); },
      setServicesLoading: (servicesLoading) => { set({ servicesLoading }); },
      setError: (error) => { set({ error }); },
      setSearchQuery: (searchQuery) => { set({ searchQuery }); },
      setSelectedCategory: (selectedCategory) => { set({ selectedCategory }); },
      setViewMode: (viewMode) => { set({ viewMode }); },
      setSpace: (space) => { set({ space, selectedCategory: null, searchQuery: '', selectedAppId: null }); },
      setBrewView: (brewView) => { set({ brewView, searchQuery: '', selectedAppId: null }); },
      setSelectedAppId: (selectedAppId) => { set({ selectedAppId }); },

      toggleFavorite: (appId) => {
        set((state) => ({
          favorites: state.favorites.includes(appId)
            ? state.favorites.filter(id => id !== appId)
            : [...state.favorites, appId],
        }));
      },
      isFavorite: (appId) => get().favorites.includes(appId),

      setCategories: (categories) => { set({ categories }); },
      addCategory: (category) => {
        set((state) => ({ categories: [...state.categories, category] }));
      },
      updateCategory: (id, updates) => {
        set((state) => ({
          categories: state.categories.map(c => c.id === id ? { ...c, ...updates } : c),
        }));
      },
      deleteCategory: (id) => {
        set((state) => ({ categories: state.categories.filter(c => c.id !== id) }));
      },

      setSources: (sources) => { set({ sources }); },
      toggleSource: (sourceId) => {
        set((state) => ({
          sources: state.sources.map(s =>
            s.id === sourceId ? { ...s, enabled: !s.enabled } : s
          ),
        }));
      },

      addGithubRepo: (repo) => {
        set((state) => {
          if (state.githubRepos.some(r => r.repoSlug === repo.repoSlug)) return state;
          return { githubRepos: [...state.githubRepos, repo] };
        });
      },
      removeGithubRepo: (repoSlug) => {
        set((state) => ({
          githubRepos: state.githubRepos.filter(r => r.repoSlug !== repoSlug),
          apps: state.apps.filter(a => a.id !== `github-${repoSlug.replace('/', '-')}`),
        }));
      },

      setLastRefreshed: (ts) => { set({ lastRefreshed: ts }); },
      setInstalledApps: (installedApps) => { set({ installedApps }); },
      setOutdatedPackages: (outdatedPackages) => { set({ outdatedPackages }); },
      setServices: (services) => { set({ services }); },

      filteredApps: () => {
        const { apps, searchQuery, selectedCategory, sources, favorites, space } = get();

        let result: App[];
        if (space === 'brew') {
          // Only respect enabled toggle within brew space
          const enabledBrewTypes = new Set(
            sources
              .filter(s => s.enabled && (s.type === 'brew-cask' || s.type === 'brew-formula'))
              .map(s => s.type)
          );
          result = apps.filter(a => enabledBrewTypes.has(a.source));
        } else {
          // GitHub space — show all github apps regardless of toggle
          result = apps.filter(a => a.source === 'github');
        }

        if (selectedCategory === 'favorites') {
          result = result.filter(app => favorites.includes(app.id));
        } else if (selectedCategory) {
          result = result.filter(app => app.category === selectedCategory);
        }

        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          result = result.filter(app =>
            app.name.toLowerCase().includes(q) ||
            app.description.toLowerCase().includes(q)
          );
        }

        return result;
      },

      getApp: (id) => get().apps.find(a => a.id === id),

      isInstalled: (app) => {
        const { installedApps } = get();
        const token = app.token ?? app.name.toLowerCase().replace(/\s+/g, '-');
        return installedApps.some(i => i.token === token);
      },

      isOutdated: (app) => {
        const { outdatedPackages } = get();
        const token = app.token ?? app.name.toLowerCase().replace(/\s+/g, '-');
        return outdatedPackages.some(p => p.name === token);
      },

      installedVersion: (app) => {
        const { installedApps } = get();
        const token = app.token ?? app.name.toLowerCase().replace(/\s+/g, '-');
        return installedApps.find(i => i.token === token)?.version ?? null;
      },
    }),
    {
      // v3: enables all sources by default + Lucide category icons.
      // Changing the key discards stale v2 data so new defaults take effect.
      name: 'zstore-state-v3',
      partialize: (state) => ({
        favorites: state.favorites,
        // categories intentionally NOT persisted — always use DEFAULT_CATEGORIES
        // so icon updates and keyword changes take effect on next load.
        sources: state.sources,
        viewMode: state.viewMode,
        selectedCategory: state.selectedCategory,
        githubRepos: state.githubRepos,
        space: state.space,
        lastRefreshed: state.lastRefreshed,
      }),
    }
  )
);
