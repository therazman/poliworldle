import { COUNTRY_BY_CCA2 } from '../data/polity';
import { getCountryDisplayName, UI_TEXT } from '../i18n/translations';
import { DIRECTION_ARROWS, formatDistance, proximityToSquares } from '../lib/geo';
import type { GuessEntry, Language } from '../types/polity';

interface GuessBoardProps {
  guesses: readonly GuessEntry[];
  unit: 'km' | 'mi';
  lang: Language;
}

export function GuessBoard({ guesses, unit, lang }: GuessBoardProps) {
  const t = UI_TEXT[lang];
  const slots = Array.from({ length: 6 }, (_, i) => guesses[i] ?? null);

  return (
    <div className="space-y-2" aria-label="Guess History">
      {slots.map((entry, idx) => {
        if (!entry) {
          return (
            <div
              key={`empty-${idx}`}
              className="flex h-11 items-center justify-between rounded-xl border border-dashed px-4 text-xs"
              style={{
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-muted)',
              }}
            >
              <span className="font-mono-data opacity-60">{t.guessSlot(idx + 1)}</span>
            </div>
          );
        }

        const guessedCountry = COUNTRY_BY_CCA2.get(entry.cca2);
        const displayName = guessedCountry
          ? getCountryDisplayName(guessedCountry, lang)
          : entry.cca2;
        const squares = proximityToSquares(entry.proximity);

        return (
          <div
            key={entry.cca2}
            className="animate-reveal grid grid-cols-[1fr_auto_auto_auto] items-center gap-2 sm:gap-3 rounded-xl border px-3 py-2.5 shadow-2xs"
            style={{
              backgroundColor: entry.isCorrect
                ? 'color-mix(in srgb, var(--tile-green) 12%, var(--bg-surface))'
                : 'var(--bg-surface)',
              borderColor: entry.isCorrect ? 'var(--tile-green)' : 'var(--border-subtle)',
            }}
          >
            <div className="flex min-w-0 items-center gap-2.5">
              <span
                className={`fi fi-${entry.cca2.toLowerCase()} shrink-0 text-base`}
                aria-hidden="true"
              />
              <span className="truncate text-sm font-bold">{displayName}</span>
            </div>

            <span
              className="font-mono-data rounded-md px-2 py-0.5 text-xs font-semibold"
              style={{
                backgroundColor: 'var(--bg-muted)',
                color: 'var(--text-primary)',
              }}
            >
              {formatDistance(entry.distanceKm, unit)}
            </span>

            <span
              className="flex h-7 w-7 items-center justify-center rounded-md text-sm"
              style={{ backgroundColor: 'var(--bg-muted)' }}
              title={entry.isCorrect ? t.correct : entry.direction}
            >
              {entry.isCorrect ? '🎯' : DIRECTION_ARROWS[entry.direction]}
            </span>

            <div className="flex items-center gap-2">
              <div className="hidden xs:flex sm:flex items-center gap-0.5">
                {squares.map((sq, sIdx) => (
                  <span
                    key={sIdx}
                    className="h-3.5 w-3.5 rounded-[3px]"
                    style={{
                      backgroundColor:
                        sq === 'green'
                          ? 'var(--tile-green)'
                          : sq === 'yellow'
                            ? 'var(--tile-yellow)'
                            : 'var(--tile-gray)',
                    }}
                  />
                ))}
              </div>
              <span className="font-mono-data w-10 text-right text-xs font-bold">
                {entry.proximity}%
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
