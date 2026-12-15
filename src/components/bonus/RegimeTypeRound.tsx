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
      <div className="flex items-center justify-between gap-2">
        <h3 className="font-serif-editorial text-xl font-bold">{t.titleRegime}</h3>
        <span className="font-mono-data text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>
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
              className="flex items-center justify-between gap-1 rounded-xl border pr-2 transition hover:shadow-xs"
              style={{
                borderColor: borderStyle,
                backgroundColor: bgStyle,
              }}
            >
              <button
                type="button"
                disabled={answered}
                onClick={() => onAnswer(rawOpt.id)}
                className="flex flex-1 items-center justify-between gap-3 px-3.5 py-3 text-left disabled:cursor-default cursor-pointer"
                style={{ opacity: dimmed ? 0.5 : 1 }}
              >
                <span className="flex items-center gap-2.5">
                  <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${rawOpt.colorClass}`} />
                  <span className="text-sm font-bold">{opt.label}</span>
                </span>
                {answered && isCorrectOption && (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                )}
                {answered && isSelected && !isCorrectOption && (
                  <XCircle className="h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
                )}
              </button>
              <InfoTooltip label={opt.label} text={opt.description} />
            </div>
          );
        })}
      </div>

      {answered && (
        <div
          className="animate-reveal space-y-3 rounded-xl border p-4"
          style={{
            backgroundColor: 'var(--bg-muted)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <div>
            <div
              className="mb-1.5 flex items-center justify-between text-[10px] font-bold uppercase tracking-wider"
              style={{ color: 'var(--text-muted)' }}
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
                      className={`h-2.5 rounded-full transition-all ${tier.colorClass} ${
                        active
                          ? 'ring-2 ring-offset-2 ring-offset-[var(--bg-muted)] ring-[var(--text-primary)] opacity-100'
                          : 'opacity-25'
                      }`}
                    />
                    <span
                      className="block truncate text-[10px] font-semibold"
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
            <p className="text-xs leading-relaxed flex-1 min-w-[200px]" style={{ color: 'var(--text-secondary)' }}>
              <strong style={{ color: 'var(--text-primary)' }}>
                {answer?.correct ? t.correct : `${correctOpt.label}.`}
              </strong>{' '}
              {localizedText.poliSciNote}
            </p>
            <button
              type="button"
              onClick={onNext}
              className="rounded-lg px-4 py-2 text-xs font-bold text-white transition hover:opacity-90 cursor-pointer shrink-0"
              style={{ backgroundColor: 'var(--accent-primary)' }}
            >
              {t.next}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
