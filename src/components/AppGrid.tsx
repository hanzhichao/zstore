'use client';
import { useEffect, useRef, useState, useMemo } from 'react';
import { Package } from 'lucide-react';
import { AppCard } from './AppCard';
import { AppListItem } from './AppListItem';
import { useAppStore } from '@/lib/store';

const PAGE_SIZE = 20;

export function AppGrid() {
  const viewMode        = useAppStore(s => s.viewMode);
  const loading         = useAppStore(s => s.loading);
  const searchQuery     = useAppStore(s => s.searchQuery);
  const selectedCategory = useAppStore(s => s.selectedCategory);
  // Pull the raw slices that drive filtering so useMemo gets stable deps
  const allApps   = useAppStore(s => s.apps);
  const sources   = useAppStore(s => s.sources);
  const favorites = useAppStore(s => s.favorites);
  const space     = useAppStore(s => s.space);

  // Memoize expensive filter across the full app list (5 000+ brew entries).
  // getState() is stable; deps array captures every relevant state slice.
  const apps = useMemo(
    () => useAppStore.getState().filteredApps(),
    [allApps, sources, favorites, searchQuery, selectedCategory, space],
  );

  // ── Pagination ────────────────────────────────────────────────────────────
  // Use the "derived state during render" pattern so page resets to 1 on the
  // SAME render as the filter change — no useEffect lag / double-render.
  const filterKey = `${searchQuery}|${String(selectedCategory)}|${space}`;
  const prevFilterKey = useRef(filterKey);
  const [page, setPage] = useState(1);

  if (prevFilterKey.current !== filterKey) {
    prevFilterKey.current = filterKey;
    if (page !== 1) setPage(1);
  }

  const loaderRef = useRef<HTMLDivElement>(null);

  // Infinite scroll: load next page when sentinel comes into view
  useEffect(() => {
    const el = loaderRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => { if (entries[0]?.isIntersecting) setPage(p => p + 1); },
      { rootMargin: '300px' },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // ── Render states ─────────────────────────────────────────────────────────
  if (loading && apps.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3 text-muted-foreground">
          <div className="h-8 w-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          <p className="text-sm">Loading apps…</p>
        </div>
      </div>
    );
  }

  if (!loading && apps.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3 text-muted-foreground">
          <Package className="h-12 w-12 opacity-30" />
          <p className="text-sm font-medium">No apps found</p>
          <p className="text-xs">Try adjusting your search or category filter</p>
        </div>
      </div>
    );
  }

  const visible = apps.slice(0, page * PAGE_SIZE);
  const hasMore = visible.length < apps.length;

  const footer = hasMore ? (
    <div ref={loaderRef} className="py-4 text-center text-xs text-muted-foreground animate-pulse">
      加载更多…
    </div>
  ) : (
    <div className="py-4 text-center text-xs text-muted-foreground">
      共 {apps.length.toLocaleString()} 个应用
    </div>
  );

  if (viewMode === 'list') {
    return (
      <div className="flex-1 overflow-auto" key={filterKey}>
        <div className="divide-y divide-border">
          {visible.map(app => <AppListItem key={app.id} app={app} />)}
        </div>
        {footer}
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-auto p-6" key={filterKey}>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
        {visible.map(app => <AppCard key={app.id} app={app} />)}
      </div>
      {footer}
    </div>
  );
}
