'use client';
import { Star, Download, ExternalLink, Copy, Check, PackageCheck, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAppStore } from '@/lib/store';
import type { App } from '@/lib/types';

function SourceBadge({ source }: { source: App['source'] }) {
  const conf: Record<App['source'], { label: string; className: string }> = {
    'brew-cask':    { label: 'Cask',    className: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400' },
    'brew-formula': { label: 'Formula', className: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400' },
    'github':       { label: 'GitHub',  className: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400' },
  };
  const { label, className } = conf[source];
  return <span className={cn('text-[10px] font-semibold px-1.5 py-0.5 rounded-sm', className)}>{label}</span>;
}

interface AppCardProps {
  app: App;
}

export function AppCard({ app }: AppCardProps) {
  const { isFavorite, toggleFavorite, setSelectedAppId, selectedAppId, isInstalled, isOutdated } = useAppStore();
  const fav = isFavorite(app.id);
  const installed = isInstalled(app);
  const outdated = isOutdated(app);
  const isSelected = selectedAppId === app.id;

  const hue = app.name.charCodeAt(0) * 137 % 360;
  const initials = app.name.slice(0, 2).toUpperCase();

  const handleCopy = (e: React.MouseEvent) => {
    e.stopPropagation();
    void navigator.clipboard.writeText(app.installCommand);
  };

  return (
    <div
      onClick={() => setSelectedAppId(isSelected ? null : app.id)}
      className={cn(
        'group relative flex flex-col rounded-xl border bg-card p-4 cursor-pointer transition-all duration-200',
        isSelected
          ? 'border-primary shadow-md ring-1 ring-primary/30'
          : 'border-border hover:border-primary/30 hover:shadow-md'
      )}
    >
      {/* Favorite */}
      <button
        onClick={(e) => { e.stopPropagation(); toggleFavorite(app.id); }}
        className={cn(
          'absolute top-3 right-3 p-1 rounded-md opacity-0 group-hover:opacity-100 transition-all',
          fav && 'opacity-100 text-yellow-500'
        )}
      >
        <Star className={cn('h-4 w-4', fav && 'fill-current')} />
      </button>

      {/* Icon + installed indicator */}
      <div className="relative w-12 h-12 mb-3">
        <div
          className="w-12 h-12 rounded-xl flex items-center justify-center text-white font-bold text-lg shadow-sm"
          style={{ backgroundColor: `hsl(${hue}, 60%, 50%)` }}
        >
          {initials}
        </div>
        {installed && (
          <div className={cn(
            'absolute -bottom-1 -right-1 rounded-full p-0.5',
            outdated ? 'bg-yellow-500' : 'bg-green-500'
          )}>
            {outdated
              ? <AlertCircle className="h-3 w-3 text-white" />
              : <PackageCheck className="h-3 w-3 text-white" />}
          </div>
        )}
      </div>

      {/* Name + source */}
      <h3 className="font-semibold text-sm leading-tight line-clamp-1 pr-5 mb-1">{app.name}</h3>
      <div className="mb-2"><SourceBadge source={app.source} /></div>

      {/* Description */}
      <p className="text-xs text-muted-foreground line-clamp-2 flex-1 mb-3">
        {app.description || 'No description available'}
      </p>

      {/* Footer */}
      <div className="flex items-center justify-between mt-auto">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          {app.downloads30d !== undefined && (
            <span className="flex items-center gap-1">
              <Download className="h-3 w-3" />{app.downloads30d.toLocaleString()}
            </span>
          )}
          {app.stars !== undefined && (
            <span className="flex items-center gap-1">
              <Star className="h-3 w-3" />{app.stars.toLocaleString()}
            </span>
          )}
        </div>
        <div className="flex items-center gap-1">
          {app.homepage && (
            <a
              href={app.homepage}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="p-1.5 rounded-md hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
            >
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          )}
          <button
            onClick={handleCopy}
            className="p-1.5 rounded-md hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
          >
            <Copy className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
