import type { BlocId, CountryRecord, RegionFilter } from '../types/polity';
import { calculateDistanceKm } from './geo';

const EPOCH_UTC_MS = Date.UTC(2026, 0, 1); // Jan 1, 2026 -> Puzzle #1

/**
 * Mulberry32 deterministic PRNG.
 */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hashString(input: string): number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function getLocalDateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getPuzzleNumber(dateKey: string): number {
  const [y, m, d] = dateKey.split('-').map(Number);
  const utcMs = Date.UTC(y, m - 1, d);
  const diffDays = Math.floor((utcMs - EPOCH_UTC_MS) / 86_400_000);
  return Math.max(1, diffDays + 1);
}

/**
 * Deterministic Fisher-Yates shuffle.
 */
export function seededShuffle<T>(items: readonly T[], seed: number): T[] {
  const arr = [...items];
  const rand = mulberry32(seed);
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Picks the deterministic Daily country so that no country repeats within a full cycle of N days.
 */
export function getDailyCountry(
  countries: readonly CountryRecord[],
  dateKey: string,
): { country: CountryRecord; puzzleNumber: number } {
  const puzzleNumber = getPuzzleNumber(dateKey);
  const cycle = Math.floor((puzzleNumber - 1) / countries.length);
  const indexInCycle = (puzzleNumber - 1) % countries.length;
  const shuffled = seededShuffle(countries, hashString(`poliworldle-cycle-${cycle}`));
  return {
    country: shuffled[indexInCycle],
    puzzleNumber,
  };
}

/**
 * Picks a Practice country filtered by region, avoiding recently played codes when possible.
 */
export function getPracticeCountry(
  countries: readonly CountryRecord[],
  region: RegionFilter,
  recentCca2s: readonly string[],
  seed?: number,
): CountryRecord {
  const pool =
    region === 'All'
      ? countries
      : countries.filter((c) => c.region === region);

  const unseen = pool.filter((c) => !recentCca2s.includes(c.cca2));
  const candidates = unseen.length > 0 ? unseen : pool;
  const rand = seed !== undefined ? mulberry32(seed) : Math.random;
  return candidates[Math.floor(rand() * candidates.length)];
}

/**
 * Generates 4 plausible multiple-choice options (1 target + 3 nearby/regional distractors)
 * for Capital or Flag bonus rounds.
 */
export function generateCountryChoices(
  target: CountryRecord,
  allCountries: readonly CountryRecord[],
  seedKey: string,
  requireCapital = false,
): CountryRecord[] {
  const others = allCountries
    .filter((c) => {
      if (c.cca2 === target.cca2) return false;
      if (requireCapital && (!c.capital[0] || c.capital[0] === 'N/A')) return false;
      if (requireCapital && c.capital[0] === target.capital[0]) return false;
      return true;
    })
    .map((c) => ({
      country: c,
      dist: calculateDistanceKm(target.latlng, c.latlng),
      sameRegion: c.region === target.region,
    }))
    .sort((a, b) => {
      if (a.sameRegion !== b.sameRegion) return a.sameRegion ? -1 : 1;
      return a.dist - b.dist;
    });

  // Pick 3 distractors from the closest 14 regional peers for authentic challenge
  const topPool = others.slice(0, Math.min(14, others.length)).map((x) => x.country);
  const picked = seededShuffle(topPool, hashString(seedKey)).slice(0, 3);
  return seededShuffle([target, ...picked], hashString(`${seedKey}-order`));
}

const ALL_BLOCS: BlocId[] = [
  'EU',
  'NATO',
  'BRICS',
  'OECD',
  'ASEAN',
  'G7',
  'G20',
  'UNSC_P5',
  'COMMONWEALTH',
  'AU',
  'OAS',
  'ARAB_LEAGUE',
  'MERCOSUR',
  'OPEC',
  'SCO',
  'EFTA',
  'PIF',
  'CARICOM',
];

const REGIONAL_BLOC_HINTS: Record<string, BlocId[]> = {
  Europe: ['EU', 'NATO', 'OECD', 'EFTA', 'G7', 'G20', 'COMMONWEALTH', 'UNSC_P5', 'SCO'],
  Asia: ['ASEAN', 'BRICS', 'SCO', 'OPEC', 'ARAB_LEAGUE', 'G20', 'OECD', 'COMMONWEALTH', 'G7', 'UNSC_P5'],
  Africa: ['AU', 'ARAB_LEAGUE', 'COMMONWEALTH', 'OPEC', 'BRICS', 'G20', 'OECD'],
  Americas: ['OAS', 'MERCOSUR', 'CARICOM', 'NATO', 'OECD', 'G7', 'G20', 'COMMONWEALTH', 'BRICS', 'OPEC'],
  Oceania: ['PIF', 'COMMONWEALTH', 'OECD', 'G20', 'ASEAN', 'BRICS'],
};

/**
 * Returns 8 plausible international organization chips for the Blocs round,
 * always including all of the country's actual memberships (up to 8).
 */
export function generateBlocOptions(target: CountryRecord, seedKey: string): BlocId[] {
  const actual = [...target.blocs];
  const preferred = (REGIONAL_BLOC_HINTS[target.region] || ALL_BLOCS).filter(
    (b) => !actual.includes(b),
  );
  const fallback = ALL_BLOCS.filter(
    (b) => !actual.includes(b) && !preferred.includes(b),
  );

  const distractors = [
    ...seededShuffle(preferred, hashString(`${seedKey}-pref`)),
    ...seededShuffle(fallback, hashString(`${seedKey}-fall`)),
  ];

  const needed = Math.max(0, 8 - actual.length);
  const combined = [...actual, ...distractors.slice(0, needed)];
  return seededShuffle(combined, hashString(`${seedKey}-blocs`));
}
