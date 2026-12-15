import type { GameSession, UserSettings, UserStats } from '../types/polity';
import { DIRECTION_ARROWS, proximityToEmoji } from './geo';

const SETTINGS_KEY = 'poliworldle:settings:v1';
const STATS_KEY = 'poliworldle:stats:v1';
const DAILY_PREFIX = 'poliworldle:daily:v1:';

export const DEFAULT_SETTINGS: UserSettings = {
  unit: 'km',
  theme: 'light',
  rotateSilhouette: false,
  lang: 'en',
};

export const DEFAULT_STATS: UserStats = {
  gamesPlayed: 0,
  gamesWon: 0,
  currentStreak: 0,
  maxStreak: 0,
  guessDistribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 },
  categoryStats: {
    form: { correct: 0, total: 0 },
    regime: { correct: 0, total: 0 },
    system: { correct: 0, total: 0 },
    architecture: { correct: 0, total: 0 },
    electoral: { correct: 0, total: 0 },
    blocs: { correct: 0, total: 0 },
  },
};

export function loadSettings(): UserSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: UserSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // ignore storage quota errors
  }
}

export function loadStats(): UserStats {
  try {
    const raw = localStorage.getItem(STATS_KEY);
    if (!raw) return DEFAULT_STATS;
    const parsed = JSON.parse(raw) as Partial<UserStats>;
    return {
      ...DEFAULT_STATS,
      ...parsed,
      guessDistribution: {
        ...DEFAULT_STATS.guessDistribution,
        ...(parsed.guessDistribution || {}),
      },
      categoryStats: {
        ...DEFAULT_STATS.categoryStats,
        ...(parsed.categoryStats || {}),
      },
    };
  } catch {
    return DEFAULT_STATS;
  }
}

export function saveStats(stats: UserStats): void {
  try {
    localStorage.setItem(STATS_KEY, JSON.stringify(stats));
  } catch {
    // ignore
  }
}

export function loadDailySession(dateKey: string): GameSession | null {
  try {
    const raw = localStorage.getItem(`${DAILY_PREFIX}${dateKey}`);
    if (!raw) return null;
    return JSON.parse(raw) as GameSession;
  } catch {
    return null;
  }
}

export function saveDailySession(session: GameSession): void {
  if (session.mode !== 'daily' || !session.dateKey) return;
  try {
    localStorage.setItem(`${DAILY_PREFIX}${session.dateKey}`, JSON.stringify(session));
  } catch {
    // ignore
  }
}

function isConsecutiveDay(prevDateKey: string | undefined, nextDateKey: string): boolean {
  if (!prevDateKey) return false;
  const [py, pm, pd] = prevDateKey.split('-').map(Number);
  const [ny, nm, nd] = nextDateKey.split('-').map(Number);
  const diff = Date.UTC(ny, nm - 1, nd) - Date.UTC(py, pm - 1, pd);
  return diff === 86_400_000;
}

export function recordMainGameResult(
  stats: UserStats,
  won: boolean,
  guessCount: number,
  dateKey?: string,
): UserStats {
  const next: UserStats = {
    ...stats,
    gamesPlayed: stats.gamesPlayed + 1,
    gamesWon: stats.gamesWon + (won ? 1 : 0),
    guessDistribution: { ...stats.guessDistribution },
    categoryStats: { ...stats.categoryStats },
  };

  if (won && guessCount >= 1 && guessCount <= 6) {
    const key = guessCount as 1 | 2 | 3 | 4 | 5 | 6;
    next.guessDistribution[key] = (next.guessDistribution[key] || 0) + 1;
  }

  if (dateKey) {
    if (won) {
      next.currentStreak = isConsecutiveDay(stats.lastDailyDate, dateKey)
        ? stats.currentStreak + 1
        : 1;
      next.maxStreak = Math.max(stats.maxStreak, next.currentStreak);
    } else {
      next.currentStreak = 0;
    }
    next.lastDailyDate = dateKey;
  }

  return next;
}

export function recordCategoryOutcome(
  stats: UserStats,
  category: keyof UserStats['categoryStats'],
  correct: boolean,
): UserStats {
  const cur = stats.categoryStats[category];
  return {
    ...stats,
    categoryStats: {
      ...stats.categoryStats,
      [category]: {
        correct: cur.correct + (correct ? 1 : 0),
        total: cur.total + 1,
      },
    },
  };
}

export function buildShareText(session: GameSession, lang: 'en' | 'ro' = 'en'): string {
  const scoreLabel =
    session.status === 'won' ? `${session.guesses.length}/6` : 'X/6';
  const modeLabel = lang === 'ro' ? 'Antrenament' : 'Practice';
  const header =
    session.mode === 'daily' && session.puzzleNumber
      ? `#PoliWorldle #${session.puzzleNumber} ${scoreLabel} 🏛️`
      : `#PoliWorldle ${modeLabel} ${scoreLabel} 🏛️`;

  const guessLines = session.guesses.map((g) => {
    const squares = proximityToEmoji(g.proximity);
    const arrow = g.isCorrect ? '🎯' : DIRECTION_ARROWS[g.direction];
    return `${squares} ${arrow}`;
  });

  const b = session.bonus;
  const poliIcons: string[] = [];
  if (b.form) poliIcons.push(b.form.correct ? '👑✅' : '👑❌');
  if (b.system) poliIcons.push(b.system.correct ? '🏛️✅' : '🏛️❌');
  if (b.regime) poliIcons.push(b.regime.correct ? '⚖️✅' : '⚖️❌');
  if (b.architecture) {
    const ok = b.architecture.territorialCorrect && b.architecture.legislatureCorrect;
    const half = b.architecture.territorialCorrect || b.architecture.legislatureCorrect;
    poliIcons.push(ok ? '🗺️✅' : half ? '🗺️🟨' : '🗺️❌');
  }
  if (b.electoral) {
    const ok = b.electoral.electoralCorrect && b.electoral.partyCorrect;
    const half = b.electoral.electoralCorrect || b.electoral.partyCorrect;
    poliIcons.push(ok ? '🗳️✅' : half ? '🗳️🟨' : '🗳️❌');
  }
  if (b.blocs) {
    poliIcons.push(b.blocs.exactMatch ? '🌐✅' : b.blocs.hits > 0 ? '🌐🟨' : '🌐❌');
  }

  const lines = [header, ...guessLines];
  if (poliIcons.length > 0) lines.push(`Poli-Sci: ${poliIcons.join(' ')}`);
  return lines.join('\n');
}
