'use client';
import {
  Star, Home, Github, Store, PackageCheck, ArrowUpCircle, Cpu,
  Code2, Zap, Film, Palette, MessageCircle, Music2, Wrench,
  PanelTop, Globe, Briefcase, BookOpen, Gamepad2, Shield, PenLine, Package,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { ScrollArea } from './ui/scroll-area';
import { Separator } from './ui/separator';
import { CategoryEditor } from './CategoryEditor';
import { Logo } from './Logo';
import { useAppStore } from '@/lib/store';
import type { Space, BrewView } from '@/lib/types';

/** Render the correct Lucide icon for a category icon name string. */
function CategoryIcon({ icon, className }: { icon: string; className?: string }) {
  const p = { className };
  switch (icon) {
    case 'Code2':         return <Code2 {...p} />;
    case 'Zap':           return <Zap {...p} />;
    case 'Film':          return <Film {...p} />;
    case 'Palette':       return <Palette {...p} />;
    case 'MessageCircle': return <MessageCircle {...p} />;
    case 'Music2':        return <Music2 {...p} />;
    case 'Wrench':        return <Wrench {...p} />;
    case 'PanelTop':      return <PanelTop {...p} />;
    case 'Globe':         return <Globe {...p} />;
    case 'Briefcase':     return <Briefcase {...p} />;
    case 'BookOpen':      return <BookOpen {...p} />;
    case 'Gamepad2':      return <Gamepad2 {...p} />;
    case 'Shield':        return <Shield {...p} />;
    case 'PenLine':       return <PenLine {...p} />;
    case 'Package':       return <Package {...p} />;
    default:              return <span className="text-base leading-none">{icon}</span>;
  }
}

export function Sidebar() {
  const {
    space, setSpace,
    brewView, setBrewView,
    categories, selectedCategory, setSelectedCategory,
    apps, favorites, sources,
    outdatedPackages, installedApps,
  } = useAppStore();

  const brewSources = sources
    .filter(s => s.enabled && (s.type === 'brew-cask' || s.type === 'brew-formula'))
    .map(s => s.type);

  const githubEnabled = sources.some(s => s.id === 'github' && s.enabled);

  const getCategoryCount = (catId: string) => {
    if (space === 'brew') {
      return apps.filter(a => a.category === catId && brewSources.includes(a.source as 'brew-cask' | 'brew-formula')).length;
    }
    return apps.filter(a => a.category === catId && a.source === 'github').length;
  };

  const allCount = space === 'brew'
    ? apps.filter(a => brewSources.includes(a.source as 'brew-cask' | 'brew-formula')).length
    : apps.filter(a => a.source === 'github').length;

  const favCount = favorites.length;

  return (
    <aside className="w-56 flex-shrink-0 border-r border-border bg-muted/20 flex flex-col h-full">
      {/* App brand */}
      <div className="px-4 py-4">
        <div className="flex items-center gap-2">
          <Logo size={28} />
          <span className="font-bold text-base">ZStore</span>
        </div>
      </div>

      {/* Space switcher */}
      <div className="px-3 pb-2">
        <div className="flex gap-1 rounded-lg bg-muted p-0.5">
          <SpaceTab space="brew" current={space} icon={<Store className="h-3.5 w-3.5" />} label="Brew" onClick={setSpace} />
          <SpaceTab space="github" current={space} icon={<Github className="h-3.5 w-3.5" />} label="GitHub" onClick={setSpace} />
        </div>
      </div>

      <Separator />

      {/* ── BREW SPACE ── */}
      {space === 'brew' && (
        <>
          <ScrollArea className="flex-1 py-2">
            {/* Store views */}
            <BrewViewItem view="store" current={brewView} icon={<Home className="h-4 w-4" />} label="Browse" onClick={setBrewView} />
            <BrewViewItem view="installed" current={brewView}
              icon={<PackageCheck className="h-4 w-4" />}
              label="Installed"
              badge={installedApps.length}
              onClick={setBrewView}
            />
            <BrewViewItem view="outdated" current={brewView}
              icon={<ArrowUpCircle className="h-4 w-4" />}
              label="Updates"
              badge={outdatedPackages.length}
              badgeVariant={outdatedPackages.length > 0 ? 'warning' : 'default'}
              onClick={setBrewView}
            />
            <BrewViewItem view="services" current={brewView}
              icon={<Cpu className="h-4 w-4" />}
              label="Services"
              onClick={setBrewView}
            />

            {/* Categories (only in store view) */}
            {brewView === 'store' && (
              <>
                <Separator className="my-2 mx-3" />
                <NavItem
                  icon={<Home className="h-4 w-4" />}
                  label="All Apps"
                  count={allCount}
                  active={selectedCategory === null}
                  onClick={() => setSelectedCategory(null)}
                />
                <NavItem
                  icon={<Star className="h-4 w-4" />}
                  label="Favorites"
                  count={favCount}
                  active={selectedCategory === 'favorites'}
                  onClick={() => setSelectedCategory('favorites')}
                />
                <Separator className="my-2 mx-3" />
                <div className="px-3 pb-1">
                  <span className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">Categories</span>
                </div>
                {categories.map(cat => (
                  <NavItem
                    key={cat.id}
                    icon={<CategoryIcon icon={cat.icon} className="h-4 w-4" />}
                    label={cat.name}
                    count={getCategoryCount(cat.id)}
                    active={selectedCategory === cat.id}
                    onClick={() => setSelectedCategory(cat.id)}
                  />
                ))}
              </>
            )}
          </ScrollArea>
          <Separator />
          <div className="px-3 py-2">
            <CategoryEditor />
          </div>
        </>
      )}

      {/* ── GITHUB SPACE ── */}
      {space === 'github' && (
        <ScrollArea className="flex-1 py-2">
          <NavItem
            icon={<Home className="h-4 w-4" />}
            label="All Apps"
            count={allCount}
            active={selectedCategory === null}
            onClick={() => setSelectedCategory(null)}
          />
          <NavItem
            icon={<Star className="h-4 w-4" />}
            label="Favorites"
            count={favCount}
            active={selectedCategory === 'favorites'}
            onClick={() => setSelectedCategory('favorites')}
          />
          {!githubEnabled && (
            <p className="text-xs text-muted-foreground mx-3 mt-2 leading-relaxed">
              Enable GitHub source in Sources settings to browse apps.
            </p>
          )}
          <Separator className="my-2 mx-3" />
          <div className="px-3 pb-1">
            <span className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">Categories</span>
          </div>
          {categories.map(cat => (
            <NavItem
              key={cat.id}
              icon={<span className="text-base leading-none">{cat.icon}</span>}
              label={cat.name}
              count={getCategoryCount(cat.id)}
              active={selectedCategory === cat.id}
              onClick={() => setSelectedCategory(cat.id)}
            />
          ))}
        </ScrollArea>
      )}
    </aside>
  );
}

// ─── Sub-components ────────────────────────────────────────

function SpaceTab({ space, current, icon, label, onClick }: {
  space: Space; current: Space; icon: React.ReactNode; label: string;
  onClick: (s: Space) => void;
}) {
  return (
    <button
      onClick={() => onClick(space)}
      className={cn(
        'flex-1 flex items-center justify-center gap-1.5 rounded-md py-1.5 text-xs font-medium transition-colors',
        current === space
          ? 'bg-background text-foreground shadow-sm'
          : 'text-muted-foreground hover:text-foreground'
      )}
    >
      {icon}{label}
    </button>
  );
}

function BrewViewItem({ view, current, icon, label, badge, badgeVariant = 'default', onClick }: {
  view: BrewView; current: BrewView; icon: React.ReactNode; label: string;
  badge?: number; badgeVariant?: 'default' | 'warning';
  onClick: (v: BrewView) => void;
}) {
  const active = current === view;
  return (
    <button
      onClick={() => onClick(view)}
      className={cn(
        'w-full flex items-center gap-2.5 px-3 py-2 text-sm rounded-md transition-colors text-left',
        active
          ? 'bg-primary text-primary-foreground font-medium'
          : 'text-muted-foreground hover:bg-muted hover:text-foreground'
      )}
    >
      <span className={cn('flex-shrink-0', active && 'text-primary-foreground')}>{icon}</span>
      <span className="flex-1">{label}</span>
      {badge !== undefined && badge > 0 && (
        <span className={cn(
          'text-xs font-semibold rounded-full px-1.5 py-0.5 min-w-[1.25rem] text-center',
          active
            ? 'bg-primary-foreground/20 text-primary-foreground'
            : badgeVariant === 'warning'
              ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/40 dark:text-yellow-400'
              : 'bg-muted text-muted-foreground'
        )}>{badge}</span>
      )}
    </button>
  );
}

function NavItem({ icon, label, count, active, onClick }: {
  icon: React.ReactNode; label: string; count: number;
  active: boolean; onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'w-full flex items-center gap-2.5 px-3 py-2 text-sm rounded-md transition-colors text-left',
        active
          ? 'bg-primary text-primary-foreground font-medium'
          : 'text-muted-foreground hover:bg-muted hover:text-foreground'
      )}
    >
      <span className={cn('flex-shrink-0', active && 'text-primary-foreground')}>{icon}</span>
      <span className="flex-1 truncate">{label}</span>
      {count > 0 && (
        <span className={cn(
          'text-xs rounded-full px-1.5 py-0.5 min-w-[1.25rem] text-center font-medium',
          active ? 'bg-primary-foreground/20 text-primary-foreground' : 'bg-muted text-muted-foreground'
        )}>
          {count > 9999 ? '9k+' : count}
        </span>
      )}
    </button>
  );
}
