import { useEffect, useRef } from 'react';
import { COUNTRY_BY_CCA2 } from '../data/polity';
import { getCountryDisplayName, UI_TEXT } from '../i18n/translations';
import { DIRECTION_ARROWS, formatDistance, proximityToSquares } from '../lib/geo';
import type { GuessEntry, Language } from '../types/polity';
import { CountryFlag } from './CountryFlag';

interface GuessBoardProps {
  guesses: readonly GuessEntry[];
  unit: 'km' | 'mi';
  lang: Language;
}

function WinningSquares({ squares }: { squares: readonly ('green' | 'yellow' | 'gray')[] }) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return;

    const nodes = containerRef.current?.querySelectorAll<HTMLSpanElement>('[data-win-tile]');
    if (!nodes) return;

    const anims: Animation[] = [];
    nodes.forEach((node, idx) => {
      if (typeof node.animate !== 'function') return;
      anims.push(
        node.animate(
          [
            { opacity: 0.35, transform: 'translateY(5px) scale(0.5)' },
            { opacity: 1, transform: 'translateY(-4px) scale(1.28)', offset: 0.52 },
            { opacity: 1, transform: 'translateY(0px) scale(1)' },
          ],
          {
            duration: 480,
            delay: 70 + idx * 80,
            easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
            fill: 'both',
          },
        ),
      );
    });

    return () => {
      for (const a of anims) a.cancel();
    };
  }, []);

  return (
    <div ref={containerRef} className="flex items-center gap-0.5" aria-hidden="true">
      {squares.map((sq, sIdx) => (
        <span
          key={sIdx}
          data-win-tile=""
          className="h-2.5 w-2.5 sm:h-3.5 sm:w-3.5 rounded-[2px]"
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
  );
}

export function GuessBoard({ guesses, unit, lang }: GuessBoardProps) {
  const t = UI_TEXT[lang];
  const slots = Array.from({ length: 6 }, (_, i) => guesses[i] ?? null);

  return (
    <div
      className="border-t"
      style={{ borderColor: 'var(--border-subtle)' }}
      aria-label="Guess history"
    >
      {slots.map((entry, idx) => {
        if (!entry) {
          return (
            <div
              key={`empty-${idx}`}
              className="flex h-11 items-center justify-between border-b px-3 rh-text-sm"
              style={{
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-muted)',
              }}
            >
              <span className="rh-tabular opacity-75">{t.guessSlot(idx + 1)}</span>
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
            className={`animate-reveal grid grid-cols-[1fr_auto_auto_auto] items-center gap-2.5 sm:gap-4 border-b px-3 py-2.5 ${
              entry.isCorrect ? 'border-l-2' : ''
            }`}
            style={{
              backgroundColor: entry.isCorrect
                ? 'color-mix(in srgb, var(--tile-green) 11%, var(--bg-surface))'
                : 'var(--bg-surface)',
              borderBottomColor: 'var(--border-subtle)',
              borderLeftColor: entry.isCorrect ? 'var(--tile-green)' : undefined,
            }}
          >
            <div className="flex min-w-0 items-center gap-2.5">
              <CountryFlag cca2={entry.cca2} className="h-4 shrink-0" />
              <span className="truncate rh-text-body font-medium">{displayName}</span>
            </div>

            <span
              className="rh-text-sm rh-tabular font-medium"
              style={{ color: 'var(--text-secondary)' }}
            >
              {formatDistance(entry.distanceKm, unit)}
            </span>

            <span
              className="flex h-6 w-6 items-center justify-center rh-text-sm"
              style={{ color: 'var(--text-primary)' }}
              title={entry.isCorrect ? t.correct : entry.direction}
            >
              {entry.isCorrect ? '🎯' : DIRECTION_ARROWS[entry.direction]}
            </span>

            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              {entry.isCorrect ? (
                <WinningSquares squares={squares} />
              ) : (
                <div className="flex items-center gap-0.5" aria-hidden="true">
                  {squares.map((sq, sIdx) => (
                    <span
                      key={sIdx}
                      className="h-2.5 w-2.5 sm:h-3.5 sm:w-3.5 rounded-[2px]"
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
              )}
              <span
                className="rh-text-sm rh-tabular w-10 sm:w-11 text-right font-semibold"
                style={{ color: entry.isCorrect ? 'var(--success)' : undefined }}
              >
                {entry.proximity}%
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
