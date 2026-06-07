'use client';
import { Star, Download, ExternalLink, Copy, PackageCheck, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAppStore } from '@/lib/store';
import type { App } from '@/lib/types';

interface AppListItemProps {
  app: App;
}

export function AppListItem({ app }: AppListItemProps) {
  const { isFavorite, toggleFavorite, setSelectedAppId, selectedAppId, isInstalled, isOutdated } = useAppStore();
  const fav = isFavorite(app.id);
  const installed = isInstalled(app);
  const outdated = isOutdated(app);
  const isSelected = selectedAppId === app.id;

  const hue = app.name.charCodeAt(0) * 137 % 360;
  const initials = app.name.slice(0, 2).toUpperCase();

  const sourceBadge = {
    'brew-cask':    'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400',
    'brew-formula': 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
    'github':       'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400',
  }[app.source];

  return (
    <div
      onClick={() => setSelectedAppId(isSelected ? null : app.id)}
      className={cn(
        'group flex items-center gap-4 px-4 py-3 cursor-pointer transition-colors border-b border-border last:border-0',
        isSelected ? 'bg-primary/5 border-l-2 border-l-primary' : 'hover:bg-muted/50'
      )}
    >
      {/* Icon */}
      <div className="relative w-10 h-10 flex-shrink-0">
        <div
          className="w-10 h-10 rounded-lg flex items-center justify-center text-white font-bold text-sm"
          style={{ backgroundColor: `hsl(${hue}, 60%, 50%)` }}
        >
          {initials}
        </div>
        {installed && (
          <div className={cn('absolute -bottom-1 -right-1 rounded-full p-0.5', outdated ? 'bg-yellow-500' : 'bg-green-500')}>
            {outdated
              ? <AlertCircle className="h-2.5 w-2.5 text-white" />
              : <PackageCheck className="h-2.5 w-2.5 text-white" />}
          </div>
        )}
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-sm">{app.name}</span>
          <span className={cn('text-[10px] font-semibold px-1.5 py-0.5 rounded-sm hidden sm:inline', sourceBadge)}>
            {app.source === 'brew-cask' ? 'Cask' : app.source === 'brew-formula' ? 'Formula' : 'GitHub'}
          </span>
          {app.version && <span className="text-xs text-muted-foreground hidden md:inline">v{app.version}</span>}
        </div>
        <p className="text-xs text-muted-foreground truncate">{app.description}</p>
      </div>

      {/* Stats */}
      <div className="flex items-center gap-4 flex-shrink-0">
        {app.downloads30d !== undefined && (
          <span className="hidden lg:flex items-center gap-1 text-xs text-muted-foreground">
            <Download className="h-3 w-3" />{app.downloads30d.toLocaleString()}
          </span>
        )}
        {app.stars !== undefined && (
          <span className="hidden lg:flex items-center gap-1 text-xs text-muted-foreground">
            <Star className="h-3 w-3" />{app.stars.toLocaleString()}
          </span>
        )}
      </div>

      {/* Actions */}
      <div className="flex items-center gap-1 flex-shrink-0">
        <button
          onClick={(e) => { e.stopPropagation(); toggleFavorite(app.id); }}
          className={cn(
            'p-1.5 rounded-md opacity-0 group-hover:opacity-100 hover:bg-muted transition-all text-muted-foreground',
            fav && 'opacity-100 text-yellow-500'
          )}
        >
          <Star className={cn('h-4 w-4', fav && 'fill-current')} />
        </button>
        {app.homepage && (
          <a
            href={app.homepage}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="p-1.5 rounded-md hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
          >
            <ExternalLink className="h-4 w-4" />
          </a>
        )}
        <button
          onClick={(e) => {
            e.stopPropagation();
            void navigator.clipboard.writeText(app.installCommand);
          }}
          className="p-1.5 rounded-md hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
          title={app.installCommand}
        >
          <Copy className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
