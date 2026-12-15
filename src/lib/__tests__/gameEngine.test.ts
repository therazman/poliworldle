import { describe, expect, it } from 'vitest';
import { COUNTRIES, COUNTRY_BY_CCA2 } from '../../data/polity';
import {
  bearingToDirection,
  calculateBearing,
  calculateDistanceKm,
  calculateProximity,
  formatDistance,
  proximityToEmoji,
} from '../geo';
import {
  generateBlocOptions,
  generateCountryChoices,
  getDailyCountry,
  getPracticeCountry,
} from '../daily';
import { buildShareText } from '../storage';

describe('Geo math utilities', () => {
  it('computes accurate great-circle distance and compass direction', () => {
    const fr = COUNTRY_BY_CCA2.get('FR')!;
    const de = COUNTRY_BY_CCA2.get('DE')!;
    const dist = calculateDistanceKm(fr.latlng, de.latlng);
    expect(dist).toBeGreaterThan(600);
    expect(dist).toBeLessThan(1200);

    const bearing = calculateBearing(fr.latlng, de.latlng);
    const dir = bearingToDirection(bearing);
    expect(['NE', 'E']).toContain(dir);

    expect(calculateDistanceKm(fr.latlng, fr.latlng)).toBe(0);
    expect(calculateProximity(0)).toBe(100);
    expect(calculateProximity(20000)).toBe(0);
    expect(proximityToEmoji(100)).toBe('🟩🟩🟩🟩🟩');
    expect(proximityToEmoji(52)).toBe('🟩🟩🟨⬜⬜');
    expect(formatDistance(1000, 'km')).toBe('1,000 km');
    expect(formatDistance(1000, 'mi')).toBe('621 mi');
  });
});

describe('Daily seeding & distractor generation', () => {
  it('returns deterministic daily country and avoids repeats over a 195-day cycle', () => {
    const first = getDailyCountry(COUNTRIES, '2026-01-01');
    const repeat = getDailyCountry(COUNTRIES, '2026-01-01');
    expect(first.country.cca2).toBe(repeat.country.cca2);
    expect(first.puzzleNumber).toBe(1);

    const seen = new Set<string>();
    const start = Date.UTC(2026, 0, 1);
    for (let i = 0; i < 195; i++) {
      const dt = new Date(start + i * 86_400_000);
      const key = dt.toISOString().slice(0, 10);
      seen.add(getDailyCountry(COUNTRIES, key).country.cca2);
    }
    expect(seen.size).toBe(195);
  });

  it('filters practice countries by region', () => {
    const euro = getPracticeCountry(COUNTRIES, 'Europe', [], 42);
    expect(euro.region).toBe('Europe');
  });

  it('generates 4 unique choices including target and 8 unique bloc options', () => {
    const fr = COUNTRY_BY_CCA2.get('FR')!;
    const choices = generateCountryChoices(fr, COUNTRIES, 'test-seed', true);
    expect(choices).toHaveLength(4);
    expect(choices.some((c) => c.cca2 === 'FR')).toBe(true);
    expect(new Set(choices.map((c) => c.cca2)).size).toBe(4);

    const blocs = generateBlocOptions(fr, 'test-seed');
    expect(blocs).toHaveLength(8);
    expect(new Set(blocs).size).toBe(8);
    for (const actual of fr.blocs) {
      expect(blocs).toContain(actual);
    }
  });

  it('formats shareable Worldle-style summary text', () => {
    const text = buildShareText({
      mode: 'daily',
      dateKey: '2026-01-01',
      puzzleNumber: 1,
      targetCca2: 'FR',
      rotationDeg: 0,
      status: 'won',
      guesses: [
        { cca2: 'DE', distanceKm: 800, bearing: 250, direction: 'W', proximity: 96, isCorrect: false },
        { cca2: 'FR', distanceKm: 0, bearing: 0, direction: 'N', proximity: 100, isCorrect: true },
      ],
      bonus: {
        form: { selected: 'republic', correct: true },
        regime: { selected: 'full_democracy', correct: true },
      },
    });
    expect(text).toContain('#PoliWorldle #1 2/6');
    expect(text).toContain('🎯');
    expect(text).toContain('Poli-Sci: 👑✅ ⚖️✅');
  });
});
