import type { App, BrewCask, BrewFormula } from './types';
import { categorizeApp, CATEGORY_MAP } from './categories';
import { getCached, setCache } from './cache';

const BREW_CASK_URL = 'https://formulae.brew.sh/api/cask.json';
const BREW_FORMULA_URL = 'https://formulae.brew.sh/api/formula.json';

function getInstallCount(record: Record<string, number> | undefined): number | undefined {
  if (!record) return undefined;
  return Object.values(record).reduce((a, b) => a + b, 0);
}

function mapCask(cask: BrewCask): App {
  const name = Array.isArray(cask.name) ? (cask.name[0] ?? cask.token) : cask.name;
  const downloads = getInstallCount(cask.analytics?.install?.['30d']);
  const category = CATEGORY_MAP[cask.token] ?? categorizeApp(name, cask.desc, cask.token);

  return {
    id: `brew-cask-${cask.token}`,
    name,
    description: cask.desc,
    source: 'brew-cask',
    category,
    version: cask.version,
    homepage: cask.homepage,
    installCommand: `brew install --cask ${cask.token}`,
    downloads30d: downloads,
    token: cask.token,
  };
}

function mapFormula(formula: BrewFormula): App {
  const downloads = getInstallCount(formula.analytics?.install?.['30d']);
  const category = categorizeApp(formula.name, formula.desc);

  return {
    id: `brew-formula-${formula.name}`,
    name: formula.name,
    description: formula.desc,
    source: 'brew-formula',
    category,
    version: formula.versions.stable,
    homepage: formula.homepage,
    installCommand: `brew install ${formula.name}`,
    downloads30d: downloads,
  };
}

export async function fetchBrewCasks(force = false): Promise<App[]> {
  if (!force) {
    const cached = getCached('brew-cask') as App[] | null;
    if (cached) return cached;
  }

  const res = await fetch(BREW_CASK_URL);
  if (!res.ok) throw new Error(`Failed to fetch brew casks: ${res.status}`);
  // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
  const data: BrewCask[] = await res.json();
  const apps = data.map(mapCask);
  setCache('brew-cask', apps);
  return apps;
}

export async function fetchBrewFormulas(force = false): Promise<App[]> {
  if (!force) {
    const cached = getCached('brew-formula') as App[] | null;
    if (cached) return cached;
  }

  const res = await fetch(BREW_FORMULA_URL);
  if (!res.ok) throw new Error(`Failed to fetch brew formulas: ${res.status}`);
  // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
  const data: BrewFormula[] = await res.json();
  const apps = data.slice(0, 3000).map(mapFormula);
  setCache('brew-formula', apps);
  return apps;
}
