export type SourceType = 'brew-cask' | 'brew-formula' | 'github';
export type ViewMode = 'card' | 'list';
export type Space = 'brew' | 'github';
export type BrewView = 'store' | 'installed' | 'outdated' | 'services';

export interface App {
  id: string;
  name: string;
  description: string;
  source: SourceType;
  category: string;
  version?: string;
  homepage?: string;
  installCommand: string;
  downloads30d?: number;
  iconUrl?: string;
  stars?: number;
  token?: string; // brew cask token
}

export interface Category {
  id: string;
  name: string;
  keywords: string[];
  icon: string;
}

export interface Source {
  id: string;
  type: SourceType;
  name: string;
  enabled: boolean;
  repoSlug?: string; // for github: "owner/repo"
  lastFetched?: number;
}

export interface CacheEntry<T> {
  data: T;
  timestamp: number;
}

export interface BrewCask {
  token: string;
  name: string[];
  desc: string;
  homepage: string;
  version: string;
  analytics?: {
    install?: {
      '30d'?: Record<string, number>;
    };
  };
}

export interface BrewFormula {
  name: string;
  desc: string;
  homepage: string;
  versions: { stable: string };
  analytics?: {
    install?: {
      '30d'?: Record<string, number>;
    };
  };
}

export interface GithubRelease {
  tag_name: string;
  name: string;
  body: string;
  assets: Array<{
    name: string;
    browser_download_url: string;
    download_count: number;
    content_type: string;
  }>;
}
