import { useState } from 'react';
import { CheckCircle2, XCircle } from 'lucide-react';
import { LEGISLATURE_OPTIONS, TERRITORIAL_OPTIONS } from '../../data/polity';
import { getLegislatureOption, getTerritorialOption, UI_TEXT } from '../../i18n/translations';
import type {
  BonusProgress,
  CountryRecord,
  Language,
  LegislatureType,
  TerritorialStructure,
} from '../../types/polity';
import { InfoTooltip } from '../InfoTooltip';

interface ArchitectureRoundProps {
  country: CountryRecord;
  lang: Language;
  answer: BonusProgress['architecture'];
  onSubmit: (territorial: TerritorialStructure, legislature: LegislatureType) => void;
  onNext: () => void;
}

export function ArchitectureRound({
  country,
  lang,
  answer,
  onSubmit,
  onNext,
}: ArchitectureRoundProps) {
  const t = UI_TEXT[lang];
  const [selectedTerritorial, setSelectedTerritorial] =
    useState<TerritorialStructure | null>(answer?.territorial ?? null);
  const [selectedLegislature, setSelectedLegislature] =
    useState<LegislatureType | null>(answer?.legislature ?? null);

  const submitted = Boolean(answer);
  const curTerr = answer?.territorial ?? selectedTerritorial;
  const curLeg = answer?.legislature ?? selectedLegislature;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <h3 className="font-serif-editorial text-xl font-bold">{t.titleStructure}</h3>
        <span className="font-mono-data text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>
          4 / 6
        </span>
      </div>

      {/* Territorial Structure */}
      <div className="space-y-2">
        <label className="block text-xs font-bold uppercase tracking-wide" style={{ color: 'var(--text-secondary)' }}>
          {t.labelTerritorial}
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          {TERRITORIAL_OPTIONS.map((rawOpt) => {
            const opt = getTerritorialOption(rawOpt.id, lang);
            const isSelected = curTerr === rawOpt.id;
            const isCorrect = country.territorialStructure === rawOpt.id;
            const dimmed = submitted && !isCorrect && !isSelected;

            let borderColor = isSelected ? 'var(--accent-primary)' : 'var(--border-subtle)';
            let bg = isSelected
              ? 'color-mix(in srgb, var(--accent-primary) 12%, var(--bg-surface))'
              : 'var(--bg-surface)';

            if (submitted) {
              if (isCorrect) {
                borderColor = 'var(--tile-green)';
                bg = 'color-mix(in srgb, var(--tile-green) 12%, var(--bg-surface))';
              } else if (isSelected && !isCorrect) {
                borderColor = 'var(--danger)';
                bg = 'color-mix(in srgb, var(--danger) 10%, var(--bg-surface))';
              }
            }

            return (
              <div
                key={rawOpt.id}
                className="flex min-w-0 items-center justify-between gap-1 rounded-xl border pr-1.5 transition"
                style={{ borderColor, backgroundColor: bg }}
              >
                <button
                  type="button"
                  disabled={submitted}
                  onClick={() => setSelectedTerritorial(rawOpt.id)}
                  className="flex min-w-0 flex-1 items-center justify-between gap-1 px-3 py-2.5 text-left cursor-pointer disabled:cursor-default"
                  style={{ opacity: dimmed ? 0.5 : 1 }}
                >
                  <span className="truncate text-sm font-bold">{opt.shortLabel}</span>
                  {submitted && isCorrect && (
                    <CheckCircle2 className="h-4 w-4 shrink-0" style={{ color: 'var(--success)' }} />
                  )}
                  {submitted && isSelected && !isCorrect && (
                    <XCircle className="h-4 w-4 shrink-0" style={{ color: 'var(--danger)' }} />
                  )}
                </button>
                <InfoTooltip label={opt.label} text={opt.description} />
              </div>
            );
          })}
        </div>
      </div>

      {/* Legislature */}
      <div className="space-y-2">
        <label className="block text-xs font-bold uppercase tracking-wide" style={{ color: 'var(--text-secondary)' }}>
          {t.labelLegislature}
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          {LEGISLATURE_OPTIONS.map((rawOpt) => {
            const opt = getLegislatureOption(rawOpt.id, lang);
            const isSelected = curLeg === rawOpt.id;
            const isCorrect = country.legislature === rawOpt.id;
            const dimmed = submitted && !isCorrect && !isSelected;

            let borderColor = isSelected ? 'var(--accent-primary)' : 'var(--border-subtle)';
            let bg = isSelected
              ? 'color-mix(in srgb, var(--accent-primary) 12%, var(--bg-surface))'
              : 'var(--bg-surface)';

            if (submitted) {
              if (isCorrect) {
                borderColor = 'var(--tile-green)';
                bg = 'color-mix(in srgb, var(--tile-green) 12%, var(--bg-surface))';
              } else if (isSelected && !isCorrect) {
                borderColor = 'var(--danger)';
                bg = 'color-mix(in srgb, var(--danger) 10%, var(--bg-surface))';
              }
            }

            return (
              <div
                key={rawOpt.id}
                className="flex min-w-0 items-center justify-between gap-1 rounded-xl border pr-1.5 transition"
                style={{ borderColor, backgroundColor: bg }}
              >
                <button
                  type="button"
                  disabled={submitted}
                  onClick={() => setSelectedLegislature(rawOpt.id)}
                  className="flex min-w-0 flex-1 items-center justify-between gap-1 px-3 py-2.5 text-left cursor-pointer disabled:cursor-default"
                  style={{ opacity: dimmed ? 0.5 : 1 }}
                >
                  <span className="truncate text-sm font-bold">{opt.label}</span>
                  {submitted && isCorrect && (
                    <CheckCircle2 className="h-4 w-4 shrink-0" style={{ color: 'var(--success)' }} />
                  )}
                  {submitted && isSelected && !isCorrect && (
                    <XCircle className="h-4 w-4 shrink-0" style={{ color: 'var(--danger)' }} />
                  )}
                </button>
                <InfoTooltip label={opt.label} text={opt.description} />
              </div>
            );
          })}
        </div>
      </div>

      {!submitted ? (
        <button
          type="button"
          disabled={!curTerr || !curLeg}
          onClick={() => curTerr && curLeg && onSubmit(curTerr, curLeg)}
          className="w-full rounded-xl py-2.5 text-sm font-bold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
          style={{ backgroundColor: 'var(--accent-primary)' }}
        >
          {t.submit}
        </button>
      ) : (
        <div
          className="animate-reveal flex flex-wrap items-center justify-between gap-3 rounded-xl border p-3.5"
          style={{
            backgroundColor: 'var(--bg-muted)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <div className="space-y-0.5 text-xs">
            <p className="font-bold">
              {(answer?.territorialCorrect ? 1 : 0) + (answer?.legislatureCorrect ? 1 : 0)}/2 ·{' '}
              {getTerritorialOption(country.territorialStructure, lang).shortLabel} ·{' '}
              {getLegislatureOption(country.legislature, lang).label}
            </p>
            {country.legislatureName && (
              <p style={{ color: 'var(--text-secondary)' }}>
                <strong>{t.legislatureLabel}:</strong> {country.legislatureName}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onNext}
            className="rounded-lg px-4 py-2 text-xs font-bold text-white transition hover:opacity-90 cursor-pointer"
            style={{ backgroundColor: 'var(--accent-primary)' }}
          >
            {t.next}
          </button>
        </div>
      )}
    </div>
  );
}
