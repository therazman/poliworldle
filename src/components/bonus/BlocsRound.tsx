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
      <div className="flex items-baseline justify-between gap-2">
        <div>
          <h3 className="font-serif-editorial rh-text-heading font-bold">{t.titleBlocs}</h3>
          <p className="rh-text-sm mt-0.5" style={{ color: 'var(--text-secondary)' }}>
            {t.blocsHint}
          </p>
        </div>
        <span className="rh-text-sm rh-tabular shrink-0 font-medium" style={{ color: 'var(--text-muted)' }}>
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
              className="flex min-w-0 items-center justify-between gap-1 overflow-hidden rounded-[4px] border pr-1 transition-[background-color,border-color,opacity] duration-[160ms]"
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
                <span className="truncate rh-text-sm font-semibold">{meta.name}</span>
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
          <span className="rh-text-sm rh-tabular font-medium" style={{ color: 'var(--text-secondary)' }}>
            {selected.length === 0 ? t.noneSelected : t.selectedCount(selected.length)}
          </span>
          <button
            type="button"
            onClick={() => onSubmit(selected)}
            className="rh-btn-primary px-5 py-2"
          >
            {t.submit}
          </button>
        </div>
      ) : (
        <div
          className="animate-reveal flex flex-wrap items-center justify-between gap-3 border-l-2 rounded-r-[4px] p-3.5"
          style={{
            backgroundColor: 'var(--bg-muted)',
            borderLeftColor: answer?.exactMatch ? 'var(--tile-green)' : 'var(--accent-primary)',
          }}
        >
          <div className="space-y-1 max-w-[65ch]">
            <p className="rh-text-body rh-tabular font-semibold">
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
              <p className="rh-text-sm" style={{ color: 'var(--text-secondary)' }}>
                {country.blocs.map((b) => getBlocLabel(b, lang).name).join(' · ')}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onViewDossier}
            className="rh-btn-primary px-4 py-2 shrink-0"
          >
            {t.viewDossier}
          </button>
        </div>
      )}
    </div>
  );
}
