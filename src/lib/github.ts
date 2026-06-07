import type { App } from './types';
import { categorizeApp } from './categories';
import { getCached, setCache, clearCache } from './cache';

export interface GithubSource {
  repoSlug: string; // "owner/repo"
  name?: string;
  description?: string;
  category?: string;
}

interface GithubRepoInfo {
  name: string;
  description: string | null;
  html_url: string;
  stargazers_count: number;
}

interface GithubAsset {
  name: string;
  browser_download_url: string;
  download_count: number;
}

interface GithubRelease {
  tag_name: string;
  assets: GithubAsset[];
}

// Optional GitHub token to increase rate limit (60 -> 5000 req/hour)
let githubToken: string | null = null;

export function setGithubToken(token: string | null) {
  githubToken = token;
}

function githubHeaders(): HeadersInit {
  const headers: Record<string, string> = { Accept: 'application/vnd.github.v3+json' };
  if (githubToken) headers['Authorization'] = `token ${githubToken}`;
  return headers;
}

async function fetchRepoInfo(repoSlug: string): Promise<GithubRepoInfo | null> {
  const res = await fetch(`https://api.github.com/repos/${repoSlug}`, { headers: githubHeaders() });
  if (!res.ok) return null;
  return res.json() as Promise<GithubRepoInfo>;
}

async function fetchLatestRelease(repoSlug: string): Promise<GithubRelease | null> {
  const res = await fetch(`https://api.github.com/repos/${repoSlug}/releases/latest`, { headers: githubHeaders() });
  if (!res.ok) return null;
  return res.json() as Promise<GithubRelease>;
}

/**
 * Build a minimal App entry from static curated data — no API calls needed.
 * Used to populate the GitHub tab instantly on startup.
 */
export function staticGithubApp(source: GithubSource): App {
  const name = source.name ?? (source.repoSlug.split('/')[1] || source.repoSlug);
  const description = source.description ?? '';
  const category = source.category ?? 'other';
  return {
    id: `github-${source.repoSlug.replace('/', '-')}`,
    name,
    description,
    source: 'github',
    category,
    homepage: `https://github.com/${source.repoSlug}`,
    installCommand: `# Visit: https://github.com/${source.repoSlug}/releases`,
  };
}

/** Convert the full curated list to displayable App entries without any network calls. */
export function getStaticGithubApps(sources: GithubSource[]): App[] {
  return sources.map(staticGithubApp);
}

export async function fetchGithubApp(source: GithubSource, force = false): Promise<App | null> {
  const cacheKey = `github-${source.repoSlug.replace('/', '__')}`;
  if (!force) {
    const cached = getCached(cacheKey) as App | null;
    if (cached) return cached;
  }

  try {
    const [repoInfo, release] = await Promise.all([
      fetchRepoInfo(source.repoSlug),
      fetchLatestRelease(source.repoSlug),
    ]);

    if (!repoInfo) return null;

    const name = source.name ?? repoInfo.name;
    const description = source.description ?? repoInfo.description ?? '';
    const category = source.category ?? categorizeApp(name, description);

    const macAsset = release
      ? (release.assets.find(a =>
          /\.(dmg|pkg|zip)$/i.test(a.name) && /mac|darwin|osx|macos/i.test(a.name)
        ) ?? release.assets.find(a => /\.(dmg|pkg)$/i.test(a.name))
          ?? release.assets[0])
      : undefined;

    const app: App = {
      id: `github-${source.repoSlug.replace('/', '-')}`,
      name,
      description,
      source: 'github',
      category,
      version: release?.tag_name,
      homepage: repoInfo.html_url,
      installCommand: macAsset
        ? `# Download: ${macAsset.browser_download_url}`
        : `# Visit: ${repoInfo.html_url}/releases`,
      downloads30d: macAsset?.download_count,
      stars: repoInfo.stargazers_count,
    };

    setCache(cacheKey, app);
    return app;
  } catch {
    return null;
  }
}

// Fetch multiple GitHub apps with concurrency limit to avoid rate limiting
export async function fetchAllGithubApps(
  sources: GithubSource[],
  force = false,
  onProgress?: (done: number, total: number) => void
): Promise<App[]> {
  if (force) {
    for (const s of sources) {
      clearCache(`github-${s.repoSlug.replace('/', '__')}`);
    }
  }

  const CONCURRENCY = 5; // max parallel requests
  const results: App[] = [];

  for (let i = 0; i < sources.length; i += CONCURRENCY) {
    const batch = sources.slice(i, i + CONCURRENCY);
    const batchResults = await Promise.allSettled(batch.map(s => fetchGithubApp(s, force)));
    for (const r of batchResults) {
      if (r.status === 'fulfilled' && r.value) results.push(r.value);
    }
    onProgress?.(Math.min(i + CONCURRENCY, sources.length), sources.length);
    // Small delay between batches to be polite to GitHub API
    if (i + CONCURRENCY < sources.length) await new Promise(r => setTimeout(r, 200));
  }

  return results;
}
