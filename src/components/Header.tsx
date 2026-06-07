'use client';
import { Search, LayoutGrid, List, RefreshCw, X } from 'lucide-react';
import { Input } from './ui/input';
import { Button } from './ui/button';
import { ToggleGroup, ToggleGroupItem } from './ui/toggle-group';
import { SourceManager } from './SourceManager';
import { useAppStore } from '@/lib/store';

interface HeaderProps {
  onRefresh: (sourceId?: string) => void;
  loading: boolean;
}

export function Header({ onRefresh, loading }: HeaderProps) {
  const {
    searchQuery, setSearchQuery, viewMode, setViewMode,
    selectedCategory, categories, lastRefreshed,
    space, brewView,
  } = useAppStore();

  const categoryName =
    selectedCategory === null    ? 'All Apps' :
    selectedCategory === 'favorites' ? 'Favorites' :
    (categories.find(c => c.id === selectedCategory)?.name ?? selectedCategory);

  const title =
    space === 'github' ? `GitHub — ${categoryName}` :
    brewView === 'installed' ? 'Installed Apps' :
    brewView === 'outdated'  ? 'Available Updates' :
    brewView === 'services'  ? 'Brew Services' :
    `Brew — ${categoryName}`;

  const lastRefreshedText = lastRefreshed
    ? `Updated ${new Date(lastRefreshed).toLocaleTimeString()}`
    : null;

  // Only show search & view toggle for store/github browse views
  const showBrowseControls = brewView === 'store' || space === 'github';

  return (
    <div className="border-b border-border bg-background/95 backdrop-blur-sm sticky top-0 z-10">
      <div className="flex items-center gap-3 px-6 py-3">
        {/* Title */}
        <div className="flex-shrink-0">
          <h2 className="font-semibold text-base">{title}</h2>
          {lastRefreshedText && showBrowseControls && (
            <p className="text-xs text-muted-foreground">{lastRefreshedText}</p>
          )}
        </div>

        <div className="flex-1" />

        {/* Search */}
        {showBrowseControls && (
          <div className="relative w-64">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search apps…"
              className="pl-8 pr-8 h-9"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        )}

        {/* View toggle */}
        {showBrowseControls && (
          <ToggleGroup
            type="single"
            value={viewMode}
            onValueChange={(v) => { if (v) setViewMode(v as 'card' | 'list'); }}
          >
            <ToggleGroupItem value="card" aria-label="Card view"><LayoutGrid className="h-4 w-4" /></ToggleGroupItem>
            <ToggleGroupItem value="list" aria-label="List view"><List className="h-4 w-4" /></ToggleGroupItem>
          </ToggleGroup>
        )}

        {/* Refresh */}
        {showBrowseControls && (
          <Button variant="outline" size="icon" onClick={() => onRefresh()} disabled={loading} className="h-9 w-9" title="Refresh">
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          </Button>
        )}

        {/* Sources */}
        <SourceManager onRefresh={onRefresh} loading={loading} />
      </div>
    </div>
  );
}
