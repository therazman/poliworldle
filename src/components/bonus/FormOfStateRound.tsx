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
      <div className="flex items-center justify-between gap-2">
        <h3 className="font-serif-editorial text-xl font-bold">{t.titleForm}</h3>
        <span className="font-mono-data text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>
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
                className="flex flex-1 items-center justify-between gap-2 px-3.5 py-3 text-left disabled:cursor-default cursor-pointer"
                style={{ opacity: dimmed ? 0.5 : 1 }}
              >
                <span className="text-sm font-bold">{opt.label}</span>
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
          className="animate-reveal flex flex-wrap items-center justify-between gap-3 rounded-xl border p-3.5"
          style={{
            backgroundColor: 'var(--bg-muted)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <div className="space-y-0.5 text-xs">
            <p className="font-bold">
              {answer?.correct ? t.correct : `${t.answerPrefix} ${correctMeta.label}`}
            </p>
            <p style={{ color: 'var(--text-secondary)' }}>
              <strong>{t.headOfState}:</strong> {localizedText.headOfStateTitle}
            </p>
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
