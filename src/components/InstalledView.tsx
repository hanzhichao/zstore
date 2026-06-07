'use client';
import { useEffect, useState } from 'react';
import { RefreshCw, Trash2, ArrowUp, PackageCheck, AlertCircle, Copy, Check, MonitorSmartphone } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { useAppStore } from '@/lib/store';
import { isTauri, brewListInstalled, brewListOutdated, brewUpgrade, brewUninstall } from '@/lib/brew-ipc';
import { getInstalledFromDb, saveInstalledToDb, getOutdatedFromDb, saveOutdatedToDb } from '@/lib/db';
import { cn } from '@/lib/utils';
import type { InstalledApp, OutdatedPackage } from '@/lib/brew-ipc';

type Tab = 'all' | 'outdated';

// ── Not-in-Tauri placeholder ───────────────────────────────────────────────
function DesktopOnlyPlaceholder({ feature }: { feature: string }) {
  return (
    <div className="flex-1 flex items-center justify-center">
      <div className="flex flex-col items-center gap-3 text-muted-foreground max-w-xs text-center">
        <MonitorSmartphone className="h-10 w-10 opacity-40" />
        <p className="text-sm font-medium">{feature} requires the desktop app</p>
        <p className="text-xs opacity-70">
          This feature calls real <code className="font-mono">brew</code> commands and is only available when running inside the ZStore macOS app.
        </p>
      </div>
    </div>
  );
}

// ── InstalledRow ─────────────────────────────────────────────────────────────
function InstalledRow({
  item, isOutdated, outdatedInfo, appName, onUpgrade, onUninstall, busy,
}: {
  item: InstalledApp;
  isOutdated: boolean;
  outdatedInfo?: OutdatedPackage;
  appName?: string;
  onUpgrade: () => void;
  onUninstall: () => void;
  busy: boolean;
}) {
  const [copied, setCopied] = useState(false);
  const cmd = item.is_cask
    ? `brew uninstall --cask ${item.token}`
    : `brew uninstall ${item.token}`;

  const copyCmd = () => {
    void navigator.clipboard.writeText(cmd).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <div className={cn(
      'flex items-center gap-4 px-6 py-3 border-b border-border last:border-0 hover:bg-muted/30 group',
      isOutdated && 'bg-yellow-50/50 dark:bg-yellow-900/10',
    )}>
      {/* Icon */}
      <div
        className="w-9 h-9 rounded-lg flex items-center justify-center text-white font-bold text-sm flex-shrink-0"
        style={{ backgroundColor: `hsl(${(appName ?? item.token).charCodeAt(0) * 137 % 360}, 60%, 50%)` }}
      >
        {(appName ?? item.token).slice(0, 2).toUpperCase()}
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="font-medium text-sm">{appName ?? item.token}</span>
          <span className={cn(
            'text-[10px] font-semibold px-1.5 py-0.5 rounded-sm',
            item.is_cask
              ? 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400'
              : 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
          )}>
            {item.is_cask ? 'Cask' : 'Formula'}
          </span>
          {isOutdated && (
            <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded-sm bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400 flex items-center gap-0.5">
              <ArrowUp className="h-2.5 w-2.5" />Update
            </span>
          )}
        </div>
        <p className="text-xs text-muted-foreground font-mono">
          {item.token}
          {item.version && ` · v${item.version}`}
          {isOutdated && outdatedInfo && ` → v${outdatedInfo.current_version}`}
        </p>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        {isOutdated && (
          <Button variant="ghost" size="sm" onClick={onUpgrade} disabled={busy}
            className="h-7 px-2 gap-1 text-yellow-600 hover:text-yellow-700 hover:bg-yellow-50 dark:hover:bg-yellow-900/20">
            {busy ? <RefreshCw className="h-3.5 w-3.5 animate-spin" /> : <ArrowUp className="h-3.5 w-3.5" />}
            Upgrade
          </Button>
        )}
        <button onClick={copyCmd} className="p-1.5 rounded-md hover:bg-muted text-muted-foreground hover:text-foreground">
          {copied ? <Check className="h-3.5 w-3.5 text-green-500" /> : <Copy className="h-3.5 w-3.5" />}
        </button>
        <Button variant="ghost" size="icon" onClick={onUninstall} disabled={busy}
          className="h-7 w-7 text-muted-foreground hover:text-destructive hover:bg-destructive/10">
          {busy ? <RefreshCw className="h-3.5 w-3.5 animate-spin" /> : <Trash2 className="h-3.5 w-3.5" />}
        </Button>
      </div>
    </div>
  );
}

// ── Main component ────────────────────────────────────────────────────────────
export function InstalledView({ initialTab = 'all' }: { initialTab?: Tab }) {
  // Bail out immediately if not running in Tauri desktop shell
  if (!isTauri()) {
    return <DesktopOnlyPlaceholder feature="Installed apps" />;
  }

  return <InstalledViewInner initialTab={initialTab} />;
}

function InstalledViewInner({ initialTab }: { initialTab: Tab }) {
  const { installedApps, outdatedPackages, setInstalledApps, setOutdatedPackages, apps } = useAppStore();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState<Tab>(initialTab);
  const [search, setSearch] = useState('');
  const [busyToken, setBusyToken] = useState<string | null>(null);

  const loadData = async (force = false) => {
    setError(null);

    // Try DB first (unless forced refresh)
    if (!force) {
      const [cachedInstalled, cachedOutdated] = await Promise.all([
        getInstalledFromDb(),
        getOutdatedFromDb(),
      ]);
      if (cachedInstalled && cachedInstalled.data.length > 0) {
        setInstalledApps(cachedInstalled.data);
        if (cachedOutdated) setOutdatedPackages(cachedOutdated.data);
        setLoading(false);
        return;
      }
    }

    setLoading(true);
    try {
      const [installed, outdated] = await Promise.all([
        brewListInstalled(),
        brewListOutdated(),
      ]);
      // Persist to DB for next time
      await Promise.all([
        saveInstalledToDb(installed),
        saveOutdatedToDb(outdated),
      ]);
      setInstalledApps(installed);
      setOutdatedPackages(outdated);
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      setError(
        msg.includes('brew') || msg.includes('not found')
          ? `brew error: ${msg}`
          : `Failed to load installed apps. ${msg}`,
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { void loadData(); }, []); // intentional: load once on mount

  const getAppName = (token: string) => apps.find(a => a.token === token)?.name;

  const items = tab === 'outdated'
    ? installedApps.filter(i => outdatedPackages.some(o => o.name === i.token))
    : installedApps;

  const filtered = items.filter(i =>
    !search.trim() || i.token.toLowerCase().includes(search.toLowerCase()) ||
    (getAppName(i.token) ?? '').toLowerCase().includes(search.toLowerCase()),
  );

  const handleUpgrade = async (item: InstalledApp) => {
    setBusyToken(item.token);
    try {
      const app = apps.find(a => a.token === item.token);
      if (app) {
        await brewUpgrade(app);
      } else {
        const { invoke } = await import('@tauri-apps/api/core');
        await invoke('brew_upgrade', { token: item.token, isCask: item.is_cask });
      }
      await loadData(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Upgrade failed');
    } finally {
      setBusyToken(null);
    }
  };

  const handleUninstall = async (item: InstalledApp) => {
    if (!confirm(`Uninstall ${getAppName(item.token) ?? item.token}?`)) return;
    setBusyToken(item.token);
    try {
      const app = apps.find(a => a.token === item.token);
      if (app) {
        await brewUninstall(app);
      } else {
        const { invoke } = await import('@tauri-apps/api/core');
        await invoke('brew_uninstall', { token: item.token, isCask: item.is_cask });
      }
      await loadData(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Uninstall failed');
    } finally {
      setBusyToken(null);
    }
  };

  if (loading && installedApps.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3 text-muted-foreground">
          <RefreshCw className="h-8 w-8 animate-spin opacity-40" />
          <p className="text-sm">Loading installed apps…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      {/* Toolbar */}
      <div className="flex items-center gap-3 px-6 py-3 border-b border-border">
        <div className="flex gap-1 rounded-lg bg-muted p-0.5">
          {(['all', 'outdated'] as Tab[]).map(t => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={cn(
                'px-3 py-1.5 rounded-md text-sm font-medium transition-colors capitalize',
                tab === t ? 'bg-background shadow-sm text-foreground' : 'text-muted-foreground hover:text-foreground',
              )}
            >
              {t === 'all' ? `All (${installedApps.length})` : `Updates (${outdatedPackages.length})`}
            </button>
          ))}
        </div>
        <Input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Filter…"
          className="h-8 w-48 text-sm"
        />
        <div className="flex-1" />
        {tab === 'outdated' && outdatedPackages.length > 0 && (
          <Button size="sm" className="gap-1.5 h-8"
            onClick={() => {
              void (async () => {
                for (const p of outdatedPackages) {
                  const item = installedApps.find(i => i.token === p.name);
                  if (item) await handleUpgrade(item);
                }
              })();
            }}
            disabled={!!busyToken || loading}
          >
            <ArrowUp className="h-3.5 w-3.5" />Upgrade All
          </Button>
        )}
        <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => { void loadData(true); }} disabled={loading}>
          <RefreshCw className={cn('h-3.5 w-3.5', loading && 'animate-spin')} />
        </Button>
      </div>

      {error && (
        <div className="mx-6 mt-3 px-4 py-2 rounded-md bg-destructive/10 text-destructive text-sm border border-destructive/20 flex items-center gap-2">
          <AlertCircle className="h-4 w-4 flex-shrink-0" />{error}
        </div>
      )}

      {filtered.length === 0 && !loading && (
        <div className="flex-1 flex items-center justify-center">
          <div className="flex flex-col items-center gap-2 text-muted-foreground">
            <PackageCheck className="h-10 w-10 opacity-30" />
            <p className="text-sm">{tab === 'outdated' ? 'All apps are up to date!' : 'No installed apps found'}</p>
          </div>
        </div>
      )}

      <div className="flex-1 overflow-y-auto">
        {filtered.map(item => (
          <InstalledRow
            key={`${item.token}-${String(item.is_cask)}`}
            item={item}
            isOutdated={outdatedPackages.some(o => o.name === item.token)}
            outdatedInfo={outdatedPackages.find(o => o.name === item.token)}
            appName={getAppName(item.token)}
            onUpgrade={() => { void handleUpgrade(item); }}
            onUninstall={() => { void handleUninstall(item); }}
            busy={busyToken === item.token}
          />
        ))}
      </div>
    </div>
  );
}
