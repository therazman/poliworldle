import { useEffect, useState } from 'react';
import { CheckCircle2, MapPin, RotateCw, XCircle } from 'lucide-react';
import { getCountryDisplayName, localizeSubregion, UI_TEXT } from '../i18n/translations';
import type { CountryRecord, Language } from '../types/polity';
import { CountryFlag } from './CountryFlag';

interface SilhouetteData {
  d: string;
  viewBox: string;
  transform?: string;
}

const silhouetteCache = new Map<string, SilhouetteData>();

interface SilhouetteStageProps {
  country: CountryRecord;
  lang: Language;
  rotationDeg: number;
  status: 'playing' | 'won' | 'lost';
  guessCount: number;
  isPractice: boolean;
  onGiveUpPractice?: () => void;
}

export function SilhouetteStage({
  country,
  lang,
  rotationDeg,
  status,
  guessCount,
  isPractice,
  onGiveUpPractice,
}: SilhouetteStageProps) {
  const t = UI_TEXT[lang];
  const revealed = status !== 'playing';
  const won = status === 'won';
  const displayName = getCountryDisplayName(country, lang);
  const subreg = localizeSubregion(country.subregion, lang);

  const [silhouette, setSilhouette] = useState<SilhouetteData | null>(() => {
    if (country.silhouettePath) {
      return { d: country.silhouettePath, viewBox: '0 0 300 300' };
    }
    return silhouetteCache.get(country.cca2) ?? null;
  });

  useEffect(() => {
    if (country.silhouettePath) {
      setSilhouette({ d: country.silhouettePath, viewBox: '0 0 300 300' });
      return;
    }
    const cached = silhouetteCache.get(country.cca2);
    if (cached) {
      setSilhouette(cached);
      return;
    }

    let cancelled = false;
    setSilhouette(null);
    fetch(`${import.meta.env.BASE_URL}silhouettes/${country.cca2}.json`)
      .then((res) => {
        if (!res.ok) throw new Error(`Failed to load silhouette ${country.cca2}`);
        return res.json() as Promise<Partial<SilhouetteData>>;
      })
      .then((data) => {
        if (data?.d) {
          const parsed: SilhouetteData = {
            d: data.d,
            viewBox: data.viewBox || '0 0 300 300',
            transform: data.transform,
          };
          silhouetteCache.set(country.cca2, parsed);
          if (!cancelled) setSilhouette(parsed);
        }
      })
      .catch(() => {
        // Silent fallback: keep empty path if offline
      });

    return () => {
      cancelled = true;
    };
  }, [country.cca2, country.silhouettePath]);

  return (
    <section
      className="relative overflow-hidden rounded-[4px] border"
      style={{
        backgroundColor: 'var(--bg-surface)',
        borderColor: won ? 'var(--tile-green)' : 'var(--border-subtle)',
      }}
    >
      {/* Cartographic Silhouette Canvas */}
      <div className="cartographic-grid relative flex flex-col items-center justify-center px-6 py-5">
        <span
          className="rh-text-sm rh-tabular pointer-events-none absolute top-2 left-1/2 -translate-x-1/2 font-semibold opacity-65"
          style={{ color: 'var(--text-muted)' }}
          aria-hidden="true"
        >
          N
        </span>
        <span
          className="rh-text-sm rh-tabular pointer-events-none absolute bottom-2 left-1/2 -translate-x-1/2 font-semibold opacity-65"
          style={{ color: 'var(--text-muted)' }}
          aria-hidden="true"
        >
          S
        </span>
        <span
          className="rh-text-sm rh-tabular pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 font-semibold opacity-65"
          style={{ color: 'var(--text-muted)' }}
          aria-hidden="true"
        >
          {lang === 'ro' ? 'V' : 'W'}
        </span>
        <span
          className="rh-text-sm rh-tabular pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 font-semibold opacity-65"
          style={{ color: 'var(--text-muted)' }}
          aria-hidden="true"
        >
          E
        </span>

        {rotationDeg !== 0 && (
          <div
            className="absolute top-2.5 right-3 inline-flex items-center gap-1 rh-text-sm font-medium"
            style={{ color: 'var(--text-secondary)' }}
          >
            <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
            {t.rotated}
          </div>
        )}

        <div className="relative flex h-52 w-52 sm:h-60 sm:w-60 items-center justify-center">
          {/* High-Visibility Cartographic Triangulation Lock-In on Correct Guess */}
          {won && (
            <>
              <span
                key={`halo-${country.cca2}`}
                className="animate-win-halo pointer-events-none absolute -inset-2 rounded-full"
                style={{
                  background:
                    'radial-gradient(circle, var(--tile-green) 0%, transparent 70%)',
                  animationDelay: '40ms',
                }}
                aria-hidden="true"
              />
              <span
                key={`pulse-1-${country.cca2}`}
                className="animate-win-pulse pointer-events-none absolute inset-1 rounded-full border-2"
                style={{
                  borderColor: 'var(--tile-green)',
                  animationDelay: '60ms',
                }}
                aria-hidden="true"
              />
              <span
                key={`pulse-2-${country.cca2}`}
                className="animate-win-pulse pointer-events-none absolute inset-5 rounded-full border-2"
                style={{
                  borderColor: 'var(--accent-gold)',
                  animationDelay: '210ms',
                }}
                aria-hidden="true"
              />
              {/* 4 Cardinal Crosshair Lock-In Ticks */}
              <span
                key={`ch-n-${country.cca2}`}
                className="animate-crosshair-lock pointer-events-none absolute top-0 left-1/2 -ml-[1px] h-3.5 w-[2px]"
                style={
                  {
                    backgroundColor: 'var(--tile-green)',
                    '--ch-y': '-14px',
                    animationDelay: '60ms',
                  } as React.CSSProperties
                }
                aria-hidden="true"
              />
              <span
                key={`ch-s-${country.cca2}`}
                className="animate-crosshair-lock pointer-events-none absolute bottom-0 left-1/2 -ml-[1px] h-3.5 w-[2px]"
                style={
                  {
                    backgroundColor: 'var(--tile-green)',
                    '--ch-y': '14px',
                    animationDelay: '60ms',
                  } as React.CSSProperties
                }
                aria-hidden="true"
              />
              <span
                key={`ch-w-${country.cca2}`}
                className="animate-crosshair-lock pointer-events-none absolute top-1/2 left-0 -mt-[1px] h-[2px] w-3.5"
                style={
                  {
                    backgroundColor: 'var(--tile-green)',
                    '--ch-x': '-14px',
                    animationDelay: '60ms',
                  } as React.CSSProperties
                }
                aria-hidden="true"
              />
              <span
                key={`ch-e-${country.cca2}`}
                className="animate-crosshair-lock pointer-events-none absolute top-1/2 right-0 -mt-[1px] h-[2px] w-3.5"
                style={
                  {
                    backgroundColor: 'var(--tile-green)',
                    '--ch-x': '14px',
                    animationDelay: '60ms',
                  } as React.CSSProperties
                }
                aria-hidden="true"
              />
            </>
          )}

          <div
            key={country.cca2}
            className={`h-full w-full ${won ? 'animate-silhouette-win' : ''}`}
          >
            <svg
              viewBox={silhouette?.viewBox ?? '0 0 300 300'}
              preserveAspectRatio="xMidYMid meet"
              className={`h-full w-full transition-[opacity,transform] duration-[220ms] ease-[var(--rh-ease)] ${
                silhouette ? 'opacity-100' : 'opacity-0'
              }`}
              style={{
                transform: revealed ? 'rotate(0deg)' : `rotate(${rotationDeg}deg)`,
              }}
              role="img"
              aria-label={revealed ? displayName : 'Mystery country map silhouette'}
            >
              {silhouette && (
                <g transform={silhouette.transform}>
                  <path
                    d={silhouette.d}
                    fill={won ? 'var(--tile-green)' : 'var(--silhouette-fill)'}
                    stroke={won ? 'var(--success)' : 'var(--silhouette-stroke)'}
                    strokeWidth="1.25"
                    vectorEffect="non-scaling-stroke"
                    strokeLinejoin="round"
                    className="transition-[fill,stroke] duration-[320ms] ease-[var(--rh-ease)]"
                  />
                </g>
              )}
            </svg>
          </div>
        </div>

        {status === 'playing' && isPractice && onGiveUpPractice && (
          <button
            type="button"
            onClick={onGiveUpPractice}
            className="mt-1 rh-text-sm font-medium underline underline-offset-2 opacity-80 transition-opacity duration-[160ms] hover:opacity-100 cursor-pointer"
            style={{ color: 'var(--text-secondary)' }}
          >
            {t.skipToQuiz}
          </button>
        )}
      </div>

      {/* Country Reveal Banner once solved or out of guesses */}
      {revealed && (
        <div
          className="animate-reveal flex flex-wrap items-center justify-between gap-3 border-t px-4 py-3.5"
          style={{
            backgroundColor: 'var(--bg-muted)',
            borderColor: 'var(--border-subtle)',
            animationDelay: won ? '100ms' : undefined,
          }}
        >
          <div className="flex items-center gap-3 min-w-0">
            <CountryFlag cca2={country.cca2} className="h-8 shrink-0" />
            <div className="min-w-0">
              <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                <h2 className="font-serif-editorial rh-text-heading font-bold">
                  {displayName}
                </h2>
                {status === 'won' ? (
                  <span
                    className="inline-flex items-center gap-1 rh-text-sm rh-tabular font-semibold"
                    style={{ color: 'var(--success)' }}
                  >
                    <CheckCircle2
                      className="animate-win-check h-4 w-4 shrink-0 self-center"
                      aria-hidden="true"
                    />
                    {t.solvedIn(guessCount)}
                  </span>
                ) : (
                  <span
                    className="inline-flex items-center gap-1 rh-text-sm font-semibold"
                    style={{ color: 'var(--danger)' }}
                  >
                    <XCircle className="h-4 w-4 shrink-0 self-center" aria-hidden="true" />
                    {t.revealed}
                  </span>
                )}
              </div>
              <p className="rh-text-sm" style={{ color: 'var(--text-secondary)' }}>
                {country.officialName}
              </p>
            </div>
          </div>

          <div
            className="inline-flex items-center gap-1.5 rh-text-sm font-medium"
            style={{ color: 'var(--text-secondary)' }}
          >
            <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>
              {country.capital[0] && country.capital[0] !== 'N/A'
                ? `${country.capital[0]} · ${subreg}`
                : subreg}
            </span>
          </div>
        </div>
      )}
    </section>
  );
}
