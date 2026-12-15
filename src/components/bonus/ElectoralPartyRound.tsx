import { useState } from 'react';
import { CheckCircle2, XCircle } from 'lucide-react';
import { ELECTORAL_OPTIONS, PARTY_SYSTEM_OPTIONS } from '../../data/polity';
import { getElectoralOption, getPartyOption, UI_TEXT } from '../../i18n/translations';
import type {
  BonusProgress,
  CountryRecord,
  ElectoralSystem,
  Language,
  PartySystem,
} from '../../types/polity';
import { InfoTooltip } from '../InfoTooltip';

interface ElectoralPartyRoundProps {
  country: CountryRecord;
  lang: Language;
  answer: BonusProgress['electoral'];
  onSubmit: (electoral: ElectoralSystem, party: PartySystem) => void;
  onNext: () => void;
}

export function ElectoralPartyRound({
  country,
  lang,
  answer,
  onSubmit,
  onNext,
}: ElectoralPartyRoundProps) {
  const t = UI_TEXT[lang];
  const [selectedElectoral, setSelectedElectoral] = useState<ElectoralSystem | null>(
    answer?.electoralSystem ?? null,
  );
  const [selectedParty, setSelectedParty] = useState<PartySystem | null>(
    answer?.partySystem ?? null,
  );

  const submitted = Boolean(answer);
  const curElec = answer?.electoralSystem ?? selectedElectoral;
  const curParty = answer?.partySystem ?? selectedParty;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <h3 className="font-serif-editorial text-xl font-bold">{t.titleElectoral}</h3>
        <span className="font-mono-data text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>
          5 / 6
        </span>
      </div>

      {/* Electoral System */}
      <div className="space-y-2">
        <label className="block text-xs font-bold uppercase tracking-wide" style={{ color: 'var(--text-secondary)' }}>
          {t.labelElectoral}
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {ELECTORAL_OPTIONS.map((rawOpt) => {
            const opt = getElectoralOption(rawOpt.id, lang);
            const isSelected = curElec === rawOpt.id;
            const isCorrect = country.electoralSystem === rawOpt.id;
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
                  onClick={() => setSelectedElectoral(rawOpt.id)}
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

      {/* Party System */}
      <div className="space-y-2">
        <label className="block text-xs font-bold uppercase tracking-wide" style={{ color: 'var(--text-secondary)' }}>
          {t.labelParty}
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          {PARTY_SYSTEM_OPTIONS.map((rawOpt) => {
            const opt = getPartyOption(rawOpt.id, lang);
            const isSelected = curParty === rawOpt.id;
            const isCorrect = country.partySystem === rawOpt.id;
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
                  onClick={() => setSelectedParty(rawOpt.id)}
                  className="flex min-w-0 flex-1 items-center justify-between gap-1 px-3 py-2.5 text-left cursor-pointer disabled:cursor-default"
                  style={{ opacity: dimmed ? 0.5 : 1 }}
                >
                  <span className="truncate text-xs font-bold">{opt.shortLabel}</span>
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
          disabled={!curElec || !curParty}
          onClick={() => curElec && curParty && onSubmit(curElec, curParty)}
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
          <div className="text-xs space-y-0.5">
            <p className="font-bold">
              {(answer?.electoralCorrect ? 1 : 0) + (answer?.partyCorrect ? 1 : 0)}/2 ·{' '}
              {getElectoralOption(country.electoralSystem, lang).shortLabel} ·{' '}
              {getPartyOption(country.partySystem, lang).shortLabel}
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
