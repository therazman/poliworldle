import { useEffect, useState } from 'react';
import { CheckCircle2, MapPin, RotateCw, XCircle } from 'lucide-react';
import { getCountryDisplayName, localizeSubregion, UI_TEXT } from '../i18n/translations';
import type { CountryRecord, Language } from '../types/polity';
import { CountryFlag } from './CountryFlag';

const silhouetteCache = new Map<string, string>();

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
  const displayName = getCountryDisplayName(country, lang);
  const subreg = localizeSubregion(country.subregion, lang);

  const [silhouettePath, setSilhouettePath] = useState<string>(
    () => country.silhouettePath ?? silhouetteCache.get(country.cca2) ?? '',
  );

  useEffect(() => {
    const inlineOrCached = country.silhouettePath ?? silhouetteCache.get(country.cca2);
    if (inlineOrCached) {
      setSilhouettePath(inlineOrCached);
      return;
    }

    let cancelled = false;
    setSilhouettePath('');
    fetch(`${import.meta.env.BASE_URL}silhouettes/${country.cca2}.json`)
      .then((res) => {
        if (!res.ok) throw new Error(`Failed to load silhouette ${country.cca2}`);
        return res.json() as Promise<{ d: string }>;
      })
      .then((data) => {
        if (data?.d) {
          silhouetteCache.set(country.cca2, data.d);
          if (!cancelled) setSilhouettePath(data.d);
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
      className="relative overflow-hidden rounded-2xl border shadow-sm"
      style={{
        backgroundColor: 'var(--bg-surface)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      {/* Cartographic Silhouette Canvas */}
      <div className="cartographic-grid relative flex flex-col items-center justify-center px-6 py-5">
        <span
          className="font-mono-data pointer-events-none absolute top-2 left-1/2 -translate-x-1/2 text-[10px] font-semibold tracking-widest opacity-50"
          style={{ color: 'var(--text-muted)' }}
          aria-hidden="true"
        >
          N
        </span>
        <span
          className="font-mono-data pointer-events-none absolute bottom-2 left-1/2 -translate-x-1/2 text-[10px] font-semibold tracking-widest opacity-50"
          style={{ color: 'var(--text-muted)' }}
          aria-hidden="true"
        >
          S
        </span>
        <span
          className="font-mono-data pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[10px] font-semibold opacity-50"
          style={{ color: 'var(--text-muted)' }}
          aria-hidden="true"
        >
          {lang === 'ro' ? 'V' : 'W'}
        </span>
        <span
          className="font-mono-data pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-semibold opacity-50"
          style={{ color: 'var(--text-muted)' }}
          aria-hidden="true"
        >
          E
        </span>

        {rotationDeg !== 0 && (
          <div
            className="absolute top-2.5 right-3 inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-secondary)',
            }}
          >
            <RotateCw className="h-3 w-3" aria-hidden="true" />
            {t.rotated}
          </div>
        )}

        <div className="relative flex h-52 w-52 sm:h-60 sm:w-60 items-center justify-center">
          <svg
            viewBox="0 0 300 300"
            className={`h-full w-full drop-shadow-sm transition-all duration-300 ${
              silhouettePath ? 'opacity-100' : 'opacity-0'
            }`}
            style={{
              transform: revealed ? 'rotate(0deg)' : `rotate(${rotationDeg}deg)`,
            }}
            role="img"
            aria-label={revealed ? displayName : 'Mystery country map silhouette'}
          >
            {silhouettePath && (
              <path
                d={silhouettePath}
                fill="var(--silhouette-fill)"
                stroke="var(--silhouette-stroke)"
                strokeWidth="1.25"
                strokeLinejoin="round"
              />
            )}
          </svg>
        </div>

        {status === 'playing' && isPractice && onGiveUpPractice && (
          <button
            type="button"
            onClick={onGiveUpPractice}
            className="mt-1 text-xs font-medium underline underline-offset-2 opacity-80 transition hover:opacity-100 cursor-pointer"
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
          }}
        >
          <div className="flex items-center gap-3">
            <CountryFlag cca2={country.cca2} className="h-8 shrink-0" />
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-serif-editorial text-xl font-bold leading-tight">
                  {displayName}
                </h2>
                {status === 'won' ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-600/15 px-2 py-0.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {t.solvedIn(guessCount)}
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full bg-rose-600/15 px-2 py-0.5 text-xs font-semibold text-rose-700 dark:text-rose-300">
                    <XCircle className="h-3.5 w-3.5" />
                    {t.revealed}
                  </span>
                )}
              </div>
              <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                {country.officialName}
              </p>
            </div>
          </div>

          <div
            className="inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-secondary)',
            }}
          >
            <MapPin className="h-3.5 w-3.5" />
            {country.capital[0] && country.capital[0] !== 'N/A'
              ? `${country.capital[0]} · ${subreg}`
              : subreg}
          </div>
        </div>
      )}
    </section>
  );
}
