'use client';
import { useState, useEffect } from 'react';
import {
  X, Star, ExternalLink, Copy, Check, Download, Github,
  PackageCheck, RefreshCw, Trash2, Terminal, AlertCircle
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Separator } from './ui/separator';
import { useAppStore } from '@/lib/store';
import { brewInstall, brewUpgrade, brewUninstall } from '@/lib/brew-ipc';
import { saveAppDetail } from '@/lib/db';
import type { App } from '@/lib/types';

type ActionState = 'idle' | 'installing' | 'upgrading' | 'uninstalling' | 'done' | 'error';

function AppIcon({ app }: { app: App }) {
  const hue = app.name.charCodeAt(0) * 137 % 360;
  const initials = app.name.slice(0, 2).toUpperCase();
  return (
    <div
      className="w-20 h-20 rounded-2xl flex items-center justify-center text-white font-bold text-2xl shadow-lg flex-shrink-0"
      style={{ backgroundColor: `hsl(${hue}, 60%, 50%)` }}
    >
      {initials}
    </div>
  );
}

function SourceLabel({ source }: { source: App['source'] }) {
  const conf = {
    'brew-cask':    { label: 'Homebrew Cask',    cls: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400' },
    'brew-formula': { label: 'Homebrew Formula',  cls: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400' },
    'github':       { label: 'GitHub Release',    cls: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400' },
  }[source];
  return <span className={cn('text-xs font-semibold px-2 py-1 rounded-md', conf.cls)}>{conf.label}</span>;
}

interface ActionLog {
  text: string;
  type: 'info' | 'success' | 'error';
}

export function AppDetailPanel() {
  const { selectedAppId, setSelectedAppId, getApp, isFavorite, toggleFavorite,
          isInstalled, isOutdated, installedVersion } = useAppStore();

  const app = selectedAppId ? getApp(selectedAppId) : undefined;

  const [copied, setCopied] = useState(false);
  const [actionState, setActionState] = useState<ActionState>('idle');
  const [logs, setLogs] = useState<ActionLog[]>([]);

  // Reset UI state and cache to DB when app changes
  useEffect(() => {
    setActionState('idle');
    setLogs([]);
    setCopied(false);
    if (app) {
      void saveAppDetail(app.id, app);
    }
  }, [selectedAppId]);

  if (!app) return null;

  const installed = isInstalled(app);
  const outdated = isOutdated(app);
  const installedVer = installedVersion(app);
  const isGithub = app.source === 'github';
  const busy = actionState === 'installing' || actionState === 'upgrading' || actionState === 'uninstalling';

  const addLog = (text: string, type: ActionLog['type'] = 'info') => {
    setLogs(prev => [...prev, { text, type }]);
  };

  const handleInstall = async () => {
    setActionState('installing');
    setLogs([{ text: `Running: ${app.installCommand}`, type: 'info' }]);
    try {
      if (isGithub) {
        await navigator.clipboard.writeText(app.installCommand);
        addLog('Download URL copied to clipboard', 'success');
        setActionState('done');
        return;
      }
      const out = await brewInstall(app);
      addLog(out || 'Installed successfully', 'success');
      setActionState('done');
    } catch (e) {
      addLog(e instanceof Error ? e.message : String(e), 'error');
      setActionState('error');
    }
  };

  const handleUpgrade = async () => {
    setActionState('upgrading');
    setLogs([{ text: `Running: brew upgrade ${app.token ?? app.name}`, type: 'info' }]);
    try {
      const out = await brewUpgrade(app);
      addLog(out || 'Upgraded successfully', 'success');
      setActionState('done');
    } catch (e) {
      addLog(e instanceof Error ? e.message : String(e), 'error');
      setActionState('error');
    }
  };

  const handleUninstall = async () => {
    if (!confirm(`Uninstall ${app.name}?`)) return;
    setActionState('uninstalling');
    setLogs([{ text: `Running: brew uninstall ${app.token ?? app.name}`, type: 'info' }]);
    try {
      const out = await brewUninstall(app);
      addLog(out || 'Uninstalled successfully', 'success');
      setActionState('done');
    } catch (e) {
      addLog(e instanceof Error ? e.message : String(e), 'error');
      setActionState('error');
    }
  };

  const handleCopy = () => {
    void navigator.clipboard.writeText(app.installCommand).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <div className="w-80 flex-shrink-0 border-l border-border bg-background flex flex-col h-full overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-border">
        <span className="text-sm font-semibold text-muted-foreground">App Details</span>
        <button
          onClick={() => setSelectedAppId(null)}
          className="p-1 rounded-md hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Scrollable content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* Icon + Title */}
        <div className="flex gap-4">
          <AppIcon app={app} />
          <div className="flex-1 min-w-0 pt-1">
            <h2 className="font-bold text-lg leading-tight">{app.name}</h2>
            <SourceLabel source={app.source} />
            {app.version && (
              <p className="text-xs text-muted-foreground mt-1">
                Latest: v{app.version}
                {installedVer && installedVer !== app.version && (
                  <span className="ml-2 text-yellow-600 dark:text-yellow-400">
                    (Installed: v{installedVer})
                  </span>
                )}
              </p>
            )}
          </div>
          <button
            onClick={() => toggleFavorite(app.id)}
            className={cn('p-1.5 rounded-md self-start', isFavorite(app.id) ? 'text-yellow-500' : 'text-muted-foreground hover:text-foreground')}
          >
            <Star className={cn('h-4 w-4', isFavorite(app.id) && 'fill-current')} />
          </button>
        </div>

        {/* Status badges */}
        <div className="flex flex-wrap gap-2">
          {installed && (
            <span className="flex items-center gap-1 text-xs font-medium bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 px-2 py-1 rounded-md">
              <PackageCheck className="h-3 w-3" />Installed
            </span>
          )}
          {outdated && (
            <span className="flex items-center gap-1 text-xs font-medium bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400 px-2 py-1 rounded-md">
              <AlertCircle className="h-3 w-3" />Update available
            </span>
          )}
          {app.downloads30d !== undefined && (
            <span className="flex items-center gap-1 text-xs text-muted-foreground bg-muted px-2 py-1 rounded-md">
              <Download className="h-3 w-3" />{app.downloads30d.toLocaleString()} /30d
            </span>
          )}
          {app.stars !== undefined && (
            <span className="flex items-center gap-1 text-xs text-muted-foreground bg-muted px-2 py-1 rounded-md">
              <Star className="h-3 w-3" />{app.stars.toLocaleString()}
            </span>
          )}
        </div>

        {/* Description */}
        <p className="text-sm text-muted-foreground leading-relaxed">{app.description || 'No description available.'}</p>

        <Separator />

        {/* Action buttons */}
        <div className="space-y-2">
          {!installed && !isGithub && (
            <Button className="w-full gap-2" onClick={() => { void handleInstall(); }} disabled={busy}>
              {actionState === 'installing'
                ? <><RefreshCw className="h-4 w-4 animate-spin" />Installing…</>
                : <><PackageCheck className="h-4 w-4" />Install</>}
            </Button>
          )}
          {!installed && isGithub && (
            <Button className="w-full gap-2" onClick={() => { void handleInstall(); }} disabled={busy}>
              <Github className="h-4 w-4" />Copy Download URL
            </Button>
          )}
          {installed && outdated && !isGithub && (
            <Button className="w-full gap-2 bg-yellow-500 hover:bg-yellow-600 text-white" onClick={() => { void handleUpgrade(); }} disabled={busy}>
              {actionState === 'upgrading'
                ? <><RefreshCw className="h-4 w-4 animate-spin" />Upgrading…</>
                : <><RefreshCw className="h-4 w-4" />Upgrade</>}
            </Button>
          )}
          {installed && !isGithub && (
            <Button variant="outline" className="w-full gap-2 text-destructive hover:text-destructive hover:bg-destructive/10" onClick={() => { void handleUninstall(); }} disabled={busy}>
              {actionState === 'uninstalling'
                ? <><RefreshCw className="h-4 w-4 animate-spin" />Uninstalling…</>
                : <><Trash2 className="h-4 w-4" />Uninstall</>}
            </Button>
          )}
        </div>

        {/* Install command */}
        <div>
          <p className="text-xs font-semibold text-muted-foreground mb-1.5 flex items-center gap-1">
            <Terminal className="h-3 w-3" />Command
          </p>
          <div className="flex gap-2">
            <code className="flex-1 text-xs bg-muted rounded-md px-3 py-2 font-mono break-all">
              {app.installCommand}
            </code>
            <button
              onClick={handleCopy}
              className="p-2 rounded-md hover:bg-muted text-muted-foreground flex-shrink-0"
            >
              {copied ? <Check className="h-4 w-4 text-green-500" /> : <Copy className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Output log */}
        {logs.length > 0 && (
          <div className="rounded-md bg-muted/50 border text-xs font-mono p-3 space-y-1 max-h-40 overflow-y-auto">
            {logs.map((log, i) => (
              <p key={i} className={cn(
                log.type === 'error' ? 'text-destructive' : log.type === 'success' ? 'text-green-600 dark:text-green-400' : 'text-muted-foreground'
              )}>{log.text}</p>
            ))}
          </div>
        )}

        <Separator />

        {/* Meta */}
        <div className="space-y-2 text-sm">
          {app.homepage && (
            <a
              href={app.homepage}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 text-primary hover:underline"
            >
              <ExternalLink className="h-4 w-4 flex-shrink-0" />
              <span className="truncate">{app.homepage}</span>
            </a>
          )}
          {app.token && (
            <p className="text-xs text-muted-foreground font-mono">Token: {app.token}</p>
          )}
        </div>
      </div>
    </div>
  );
}
