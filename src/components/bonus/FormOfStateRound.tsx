import { CheckCircle2, XCircle } from 'lucide-react';
import { FORM_OF_STATE_OPTIONS } from '../../data/polity';
import { useLocalizedPolityText } from '../../data/polity/useLocalizedPolityText';
import { getFormOption, UI_TEXT } from '../../i18n/translations';
import type { BonusProgress, CountryRecord, FormOfState, Language } from '../../types/polity';
import { InfoTooltip } from '../InfoTooltip';

interface FormOfStateRoundProps {
  country: CountryRecord;
  lang: Language;
  answer: BonusProgress['form'];
  onAnswer: (selected: FormOfState) => void;
  onNext: () => void;
}

export function FormOfStateRound({
  country,
  lang,
  answer,
  onAnswer,
  onNext,
}: FormOfStateRoundProps) {
  const t = UI_TEXT[lang];
  const answered = Boolean(answer);
  const correctMeta = getFormOption(country.formOfState, lang);
  const localizedText = useLocalizedPolityText(country, lang);

  return (
    <div className="space-y-4">
      <div className="flex items-baseline justify-between gap-2">
        <h3 className="font-serif-editorial rh-text-heading font-bold">{t.titleForm}</h3>
        <span className="rh-text-sm rh-tabular font-medium" style={{ color: 'var(--text-muted)' }}>
          1 / 6
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {FORM_OF_STATE_OPTIONS.map((rawOpt) => {
          const opt = getFormOption(rawOpt.id, lang);
          const isSelected = answer?.selected === rawOpt.id;
          const isCorrectOption = country.formOfState === rawOpt.id;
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
                className="flex min-w-0 flex-1 items-center justify-between gap-2 px-3.5 py-2.5 text-left disabled:cursor-default cursor-pointer"
                style={{ opacity: dimmed ? 0.5 : 1 }}
              >
                <span className="rh-text-body font-medium">{opt.label}</span>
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
          className="animate-reveal flex flex-wrap items-center justify-between gap-3 border-l-2 rounded-r-[4px] p-3.5"
          style={{
            backgroundColor: 'var(--bg-muted)',
            borderLeftColor: answer?.correct ? 'var(--tile-green)' : 'var(--accent-primary)',
          }}
        >
          <div className="space-y-1 max-w-[65ch]">
            <p className="rh-text-body font-semibold">
              {answer?.correct ? t.correct : `${t.answerPrefix} ${correctMeta.label}`}
            </p>
            <p className="rh-text-sm" style={{ color: 'var(--text-secondary)' }}>
              <strong>{t.headOfState}:</strong> {localizedText.headOfStateTitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onNext}
            className="rh-btn-primary px-4 py-2 shrink-0"
          >
            {t.next}
          </button>
        </div>
      )}
    </div>
  );
}
