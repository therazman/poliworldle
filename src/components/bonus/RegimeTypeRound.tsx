import { CheckCircle2, XCircle } from 'lucide-react';
import { REGIME_TYPE_OPTIONS } from '../../data/polity';
import { useLocalizedPolityText } from '../../data/polity/useLocalizedPolityText';
import { getRegimeOption, UI_TEXT } from '../../i18n/translations';
import type { BonusProgress, CountryRecord, Language, RegimeType } from '../../types/polity';
import { InfoTooltip } from '../InfoTooltip';

interface RegimeTypeRoundProps {
  country: CountryRecord;
  lang: Language;
  answer: BonusProgress['regime'];
  onAnswer: (selected: RegimeType) => void;
  onNext: () => void;
}

export function RegimeTypeRound({
  country,
  lang,
  answer,
  onAnswer,
  onNext,
}: RegimeTypeRoundProps) {
  const t = UI_TEXT[lang];
  const answered = Boolean(answer);
  const correctOpt = getRegimeOption(country.regimeType, lang);
  const localizedText = useLocalizedPolityText(country, lang);

  return (
    <div className="space-y-4">
      <div className="flex items-baseline justify-between gap-2">
        <h3 className="font-serif-editorial rh-text-heading font-bold">{t.titleRegime}</h3>
        <span className="rh-text-sm rh-tabular font-medium" style={{ color: 'var(--text-muted)' }}>
          3 / 6
        </span>
      </div>

      <div className="space-y-2">
        {REGIME_TYPE_OPTIONS.map((rawOpt) => {
          const opt = getRegimeOption(rawOpt.id, lang);
          const isSelected = answer?.selected === rawOpt.id;
          const isCorrectOption = country.regimeType === rawOpt.id;
          const dimmed = answered && !isCorrectOption && !isSelected;

          let borderStyle = 'var(--border-subtle)';
          let bgStyle = 'var(--bg-surface)';
          if (answered) {
            if (isCorrectOption) {
              borderStyle = 'var(--tile-green)';
              bgStyle = 'color-mix(in srgb, var(--tile-green) 12%, var(--bg-surface))';
            } else if (isSelected && !isCorrectOption) {
              borderStyle = 'var(--danger)';
              bgStyle = 'color-mix(in srgb, var(--danger) 10%, var(--bg-surface))';
            }
          }

          return (
            <div
              key={rawOpt.id}
              className="flex min-w-0 items-center justify-between gap-1 rounded-[4px] border pr-2 transition-[background-color,border-color,opacity] duration-[160ms]"
              style={{
                borderColor: borderStyle,
                backgroundColor: bgStyle,
              }}
            >
              <button
                type="button"
                disabled={answered}
                onClick={() => onAnswer(rawOpt.id)}
                className="flex min-w-0 flex-1 items-center justify-between gap-3 px-3.5 py-2.5 text-left disabled:cursor-default cursor-pointer"
                style={{ opacity: dimmed ? 0.5 : 1 }}
              >
                <span className="flex items-center gap-2.5">
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-[2px]"
                    style={{ backgroundColor: rawOpt.colorVar }}
                    aria-hidden="true"
                  />
                  <span className="rh-text-body font-medium">{opt.label}</span>
                </span>
                {answered && isCorrectOption && (
                  <CheckCircle2 className="h-4 w-4 shrink-0" style={{ color: 'var(--success)' }} aria-hidden="true" />
                )}
                {answered && isSelected && !isCorrectOption && (
                  <XCircle className="h-4 w-4 shrink-0" style={{ color: 'var(--danger)' }} aria-hidden="true" />
                )}
              </button>
              <InfoTooltip label={opt.label} text={opt.description} />
            </div>
          );
        })}
      </div>

      {answered && (
        <div
          className="animate-reveal space-y-3 border-l-2 rounded-r-[4px] p-4"
          style={{
            backgroundColor: 'var(--bg-muted)',
            borderLeftColor: answer?.correct ? 'var(--tile-green)' : 'var(--accent-primary)',
          }}
        >
          <div>
            <div
              className="mb-1.5 flex items-center justify-between rh-text-sm font-semibold"
              style={{ color: 'var(--text-secondary)' }}
            >
              <span>{t.democratic}</span>
              <span>{t.totalitarian}</span>
            </div>
            <div className="grid grid-cols-5 gap-1.5">
              {REGIME_TYPE_OPTIONS.map((tier) => {
                const active = tier.id === country.regimeType;
                const tierLabel = getRegimeOption(tier.id, lang).shortLabel;
                return (
                  <div key={tier.id} className="space-y-1 text-center">
                    <div
                      className={`h-2.5 rounded-[2px] transition-opacity duration-[160ms] ${
                        active
                          ? 'ring-2 ring-offset-2 ring-offset-[var(--bg-muted)] ring-[var(--text-primary)] opacity-100'
                          : 'opacity-30'
                      }`}
                      style={{ backgroundColor: tier.colorVar }}
                    />
                    <span
                      className="block truncate rh-text-sm font-medium"
                      style={{
                        color: active ? 'var(--text-primary)' : 'var(--text-muted)',
                      }}
                    >
                      {tierLabel}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <p className="rh-text-sm leading-relaxed flex-1 min-w-[200px] max-w-[65ch]" style={{ color: 'var(--text-secondary)' }}>
              <strong style={{ color: 'var(--text-primary)' }}>
                {answer?.correct ? t.correct : `${correctOpt.label}.`}
              </strong>{' '}
              {localizedText.poliSciNote}
            </p>
            <button
              type="button"
              onClick={onNext}
              className="rh-btn-primary px-4 py-2 shrink-0"
            >
              {t.next}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
