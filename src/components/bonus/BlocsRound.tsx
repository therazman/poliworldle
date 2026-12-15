import { useMemo, useState } from 'react';
import { Check, X } from 'lucide-react';
import { generateBlocOptions } from '../../lib/daily';
import { getBlocLabel, UI_TEXT } from '../../i18n/translations';
import type { BlocId, BonusProgress, CountryRecord, Language } from '../../types/polity';
import { InfoTooltip } from '../InfoTooltip';

interface BlocsRoundProps {
  country: CountryRecord;
  lang: Language;
  seedKey: string;
  answer: BonusProgress['blocs'];
  onSubmit: (selected: BlocId[]) => void;
  onViewDossier: () => void;
}

export function BlocsRound({
  country,
  lang,
  seedKey,
  answer,
  onSubmit,
  onViewDossier,
}: BlocsRoundProps) {
  const t = UI_TEXT[lang];
  const options = useMemo(
    () => generateBlocOptions(country, `${seedKey}-${country.cca2}`),
    [country, seedKey],
  );
  const [selected, setSelected] = useState<BlocId[]>(answer?.selected ?? []);

  const submitted = Boolean(answer);
  const activeSelected = answer?.selected ?? selected;
  const actualSet = useMemo(() => new Set(country.blocs), [country.blocs]);

  const toggleBloc = (bloc: BlocId) => {
    if (submitted) return;
    setSelected((prev) =>
      prev.includes(bloc) ? prev.filter((b) => b !== bloc) : [...prev, bloc],
    );
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h3 className="font-serif-editorial text-xl font-bold">{t.titleBlocs}</h3>
          <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
            {t.blocsHint}
          </p>
        </div>
        <span className="font-mono-data text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>
          6 / 6
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {options.map((bloc) => {
          const meta = getBlocLabel(bloc, lang);
          const isPicked = activeSelected.includes(bloc);
          const isMember = actualSet.has(bloc);
          const dimmed = submitted && !isMember && !isPicked;

          let borderColor = isPicked ? 'var(--accent-primary)' : 'var(--border-subtle)';
          let bgColor = isPicked
            ? 'color-mix(in srgb, var(--accent-primary) 14%, var(--bg-surface))'
            : 'var(--bg-surface)';
          let tag: 'hit' | 'missed' | 'wrong' | null = null;

          if (submitted) {
            if (isMember && isPicked) {
              tag = 'hit';
              borderColor = 'var(--tile-green)';
              bgColor = 'color-mix(in srgb, var(--tile-green) 14%, var(--bg-surface))';
            } else if (isMember && !isPicked) {
              tag = 'missed';
              borderColor = 'var(--tile-yellow)';
              bgColor = 'color-mix(in srgb, var(--tile-yellow) 14%, var(--bg-surface))';
            } else if (!isMember && isPicked) {
              tag = 'wrong';
              borderColor = 'var(--danger)';
              bgColor = 'color-mix(in srgb, var(--danger) 12%, var(--bg-surface))';
            }
          }

          return (
            <div
              key={bloc}
              className="flex min-w-0 items-center justify-between gap-1 overflow-hidden rounded-xl border pr-1 transition"
              style={{
                borderColor,
                backgroundColor: bgColor,
              }}
            >
              <button
                type="button"
                disabled={submitted}
                onClick={() => toggleBloc(bloc)}
                className="flex min-w-0 flex-1 items-center justify-between gap-1 px-2.5 py-2.5 text-left cursor-pointer disabled:cursor-default"
                style={{ opacity: dimmed ? 0.5 : 1 }}
              >
                <span className="truncate text-xs font-bold">{meta.name}</span>
                {tag === 'hit' && (
                  <Check
                    className="h-3.5 w-3.5 shrink-0"
                    style={{ color: 'var(--success)' }}
                    aria-hidden="true"
                  />
                )}
                {tag === 'wrong' && (
                  <X
                    className="h-3.5 w-3.5 shrink-0"
                    style={{ color: 'var(--danger)' }}
                    aria-hidden="true"
                  />
                )}
                {tag === 'missed' && (
                  <span
                    className="h-2 w-2 shrink-0 rounded-full"
                    style={{ backgroundColor: 'var(--tile-yellow)' }}
                    aria-hidden="true"
                  />
                )}
              </button>
              <InfoTooltip label={meta.name} text={meta.fullName} />
            </div>
          );
        })}
      </div>

      {!submitted ? (
        <div className="flex items-center justify-between gap-3">
          <span className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
            {selected.length === 0 ? t.noneSelected : t.selectedCount(selected.length)}
          </span>
          <button
            type="button"
            onClick={() => onSubmit(selected)}
            className="rounded-xl px-5 py-2 text-sm font-bold transition hover:opacity-90 cursor-pointer"
            style={{
              backgroundColor: 'var(--accent-primary)',
              color: 'var(--on-accent)',
            }}
          >
            {t.submit}
          </button>
        </div>
      ) : (
        <div
          className="animate-reveal flex flex-wrap items-center justify-between gap-3 rounded-xl border p-3.5"
          style={{
            backgroundColor: 'var(--bg-muted)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <div className="text-xs space-y-0.5">
            <p className="font-bold">
              {answer?.exactMatch
                ? t.exactMatch
                : country.blocs.length === 0
                  ? t.outsideBlocs
                  : t.matchedBlocs(
                      answer?.hits ?? 0,
                      answer?.totalExpected ?? 0,
                      answer?.falsePositives ?? 0,
                    )}
            </p>
            {country.blocs.length > 0 && (
              <p style={{ color: 'var(--text-secondary)' }}>
                {country.blocs.map((b) => getBlocLabel(b, lang).name).join(' · ')}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onViewDossier}
            className="rounded-lg px-4 py-2 text-xs font-bold transition hover:opacity-90 cursor-pointer shrink-0"
            style={{
              backgroundColor: 'var(--tile-green)',
              color: 'var(--on-accent)',
            }}
          >
            {t.viewDossier}
          </button>
        </div>
      )}
    </div>
  );
}
