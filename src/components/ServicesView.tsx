'use client';
import { useEffect, useState } from 'react';
import { Play, Square, RefreshCw, AlertCircle, CheckCircle2, XCircle, HelpCircle, MonitorSmartphone } from 'lucide-react';
import { Button } from './ui/button';
import { useAppStore } from '@/lib/store';
import { isTauri, brewServicesList, brewServiceAction } from '@/lib/brew-ipc';
import { getServicesFromDb, saveServicesToDb } from '@/lib/db';
import { cn } from '@/lib/utils';
import type { BrewService } from '@/lib/brew-ipc';

function StatusIcon({ status }: { status: string }) {
  if (status === 'started') return <CheckCircle2 className="h-4 w-4 text-green-500" />;
  if (status === 'stopped') return <XCircle className="h-4 w-4 text-muted-foreground" />;
  if (status === 'error')   return <AlertCircle className="h-4 w-4 text-destructive" />;
  return <HelpCircle className="h-4 w-4 text-muted-foreground" />;
}

function StatusBadge({ status }: { status: string }) {
  const cls = {
    started: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
    stopped: 'bg-muted text-muted-foreground',
    error:   'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
  }[status] ?? 'bg-muted text-muted-foreground';
  return <span className={cn('text-xs font-medium px-2 py-0.5 rounded-full capitalize', cls)}>{status}</span>;
}

export function ServicesView() {
  if (!isTauri()) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3 text-muted-foreground max-w-xs text-center">
          <MonitorSmartphone className="h-10 w-10 opacity-40" />
          <p className="text-sm font-medium">Services require the desktop app</p>
          <p className="text-xs opacity-70">
            Managing brew services calls real system commands and is only available inside the ZStore macOS app.
          </p>
        </div>
      </div>
    );
  }
  return <ServicesViewInner />;
}

function ServicesViewInner() {
  const { services, setServices, servicesLoading, setServicesLoading } = useAppStore();
  const [busyService, setBusyService] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadServices = async (force = false) => {
    setError(null);

    // Try DB first (unless forced refresh)
    if (!force) {
      const cached = await getServicesFromDb();
      if (cached && cached.data.length > 0) {
        setServices(cached.data);
        setServicesLoading(false);
        return;
      }
    }

    setServicesLoading(true);
    try {
      const list = await brewServicesList();
      await saveServicesToDb(list);
      setServices(list);
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      setError(`Failed to load services: ${msg}`);
    } finally {
      setServicesLoading(false);
    }
  };

  useEffect(() => {
    void loadServices();
  }, []); // intentional: load once on mount

  const handleAction = async (service: BrewService, action: 'start' | 'stop' | 'restart') => {
    setBusyService(service.name);
    try {
      await brewServiceAction(service.name, action);
      await loadServices(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Action failed');
    } finally {
      setBusyService(null);
    }
  };

  if (servicesLoading && services.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3 text-muted-foreground">
          <RefreshCw className="h-8 w-8 animate-spin opacity-40" />
          <p className="text-sm">Loading services…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      {/* Toolbar */}
      <div className="flex items-center justify-between px-6 py-3 border-b border-border">
        <div>
          <h2 className="font-semibold">Brew Services</h2>
          <p className="text-xs text-muted-foreground">{services.length} services</p>
        </div>
        <Button variant="outline" size="sm" onClick={() => { void loadServices(true); }} disabled={servicesLoading} className="gap-2">
          <RefreshCw className={cn('h-3.5 w-3.5', servicesLoading && 'animate-spin')} />
          Refresh
        </Button>
      </div>

      {error && (
        <div className="mx-6 mt-3 px-4 py-2 rounded-md bg-destructive/10 text-destructive text-sm border border-destructive/20 flex items-center gap-2">
          <AlertCircle className="h-4 w-4 flex-shrink-0" />{error}
        </div>
      )}

      {services.length === 0 && !servicesLoading && !error && (
        <div className="flex-1 flex items-center justify-center text-muted-foreground">
          <p className="text-sm">No services found</p>
        </div>
      )}

      {/* Services list */}
      <div className="flex-1 overflow-y-auto">
        {/* Header row */}
        {services.length > 0 && (
          <div className="grid grid-cols-[1fr_100px_80px_160px] gap-4 px-6 py-2 text-xs font-semibold text-muted-foreground uppercase tracking-wide border-b border-border bg-muted/30">
            <span>Service</span>
            <span>Status</span>
            <span>User</span>
            <span>Actions</span>
          </div>
        )}
        {services.map(service => (
          <div
            key={service.name}
            className="grid grid-cols-[1fr_100px_80px_160px] gap-4 items-center px-6 py-3 border-b border-border last:border-0 hover:bg-muted/30"
          >
            <div className="flex items-center gap-2 min-w-0">
              <StatusIcon status={service.status} />
              <span className="font-medium text-sm truncate">{service.name}</span>
            </div>
            <StatusBadge status={service.status} />
            <span className="text-xs text-muted-foreground truncate">{service.user ?? '—'}</span>
            <div className="flex items-center gap-1">
              {service.status !== 'started' && (
                <Button
                  variant="ghost" size="sm"
                  onClick={() => { void handleAction(service, 'start'); }}
                  disabled={busyService === service.name}
                  className="h-7 px-2 gap-1 text-green-600 hover:text-green-700 hover:bg-green-50 dark:hover:bg-green-900/20"
                >
                  {busyService === service.name
                    ? <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                    : <Play className="h-3.5 w-3.5" />}
                  Start
                </Button>
              )}
              {service.status === 'started' && (
                <Button
                  variant="ghost" size="sm"
                  onClick={() => { void handleAction(service, 'stop'); }}
                  disabled={busyService === service.name}
                  className="h-7 px-2 gap-1 text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20"
                >
                  {busyService === service.name
                    ? <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                    : <Square className="h-3.5 w-3.5" />}
                  Stop
                </Button>
              )}
              <Button
                variant="ghost" size="sm"
                onClick={() => { void handleAction(service, 'restart'); }}
                disabled={busyService === service.name}
                className="h-7 px-2 gap-1 text-muted-foreground hover:text-foreground"
              >
                <RefreshCw className={cn('h-3.5 w-3.5', busyService === service.name && 'animate-spin')} />
                Restart
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
