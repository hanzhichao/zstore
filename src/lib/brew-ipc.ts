/**
 * Tauri IPC bindings for brew commands.
 * Falls back to a mock/no-op when running in browser (dev without Tauri).
 */
import type { App } from './types';

export interface InstalledApp {
  token: string;
  is_cask: boolean;
  version: string | null;
}

export interface BrewInfo {
  token: string;
  installed_version: string | null;
  latest_version: string | null;
  outdated: boolean;
}

export interface BrewService {
  name: string;
  status: string;
  user: string | null;
  file: string | null;
}

export interface OutdatedPackage {
  name: string;
  installed_versions: string[];
  current_version: string;
  is_cask: boolean;
}

type ServiceAction = 'start' | 'stop' | 'restart';

/** Returns true when running inside the Tauri desktop shell. */
export function isTauri(): boolean {
  return typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window;
}

async function invoke<T>(cmd: string, args?: Record<string, unknown>): Promise<T> {
  if (!isTauri()) {
    throw new Error(`Tauri not available (running in browser). Command: ${cmd}`);
  }
  const { invoke: tauriInvoke } = await import('@tauri-apps/api/core');
  // Tauri IPC rejects with a plain string on Rust Err — normalise to Error.
  return tauriInvoke<T>(cmd, args).catch((e: unknown) => {
    throw e instanceof Error ? e : new Error(String(e));
  });
}

export async function brewInstall(app: App): Promise<string> {
  const isCask = app.source === 'brew-cask';
  const token = app.token ?? app.name.toLowerCase().replace(/\s+/g, '-');
  return invoke<string>('brew_install', { token, isCask });
}

export async function brewUpgrade(app: App): Promise<string> {
  const isCask = app.source === 'brew-cask';
  const token = app.token ?? app.name.toLowerCase().replace(/\s+/g, '-');
  return invoke<string>('brew_upgrade', { token, isCask });
}

export async function brewUninstall(app: App): Promise<string> {
  const isCask = app.source === 'brew-cask';
  const token = app.token ?? app.name.toLowerCase().replace(/\s+/g, '-');
  return invoke<string>('brew_uninstall', { token, isCask });
}

export async function brewListInstalled(): Promise<InstalledApp[]> {
  return invoke<InstalledApp[]>('brew_list_installed');
}

export async function brewGetInfo(token: string, isCask: boolean): Promise<BrewInfo> {
  return invoke<BrewInfo>('brew_info', { token, isCask });
}

export async function brewServicesList(): Promise<BrewService[]> {
  return invoke<BrewService[]>('brew_services_list');
}

export async function brewServiceAction(name: string, action: ServiceAction): Promise<string> {
  return invoke<string>('brew_service_action', { name, action });
}

export async function brewListOutdated(): Promise<OutdatedPackage[]> {
  return invoke<OutdatedPackage[]>('brew_list_outdated');
}
