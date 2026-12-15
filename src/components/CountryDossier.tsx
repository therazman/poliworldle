import { useState } from 'react';
import {
  ArrowLeft,
  Award,
  Check,
  RefreshCw,
  Share2,
} from 'lucide-react';
import { REGIME_TYPE_OPTIONS } from '../data/polity';
import { useLocalizedPolityText } from '../data/polity/useLocalizedPolityText';
import {
  getBlocLabel,
  getCountryDisplayName,
  getElectoralOption,
  getFormOption,
  getLegislatureOption,
  getPartyOption,
  getRegimeOption,
  getSystemOption,
  getTerritorialOption,
  UI_TEXT,
} from '../i18n/translations';
import { buildShareText } from '../lib/storage';
import type { CountryRecord, GameSession, Language } from '../types/polity';

interface CountryDossierProps {
  country: CountryRecord;
  session: GameSession;
  lang: Language;
  poliSciScore: number;
  onReviewRounds: () => void;
  onPlayPractice: () => void;
}

export function CountryDossier({
  country,
  session,
  lang,
  poliSciScore,
  onReviewRounds,
  onPlayPractice,
}: CountryDossierProps) {
  const [copied, setCopied] = useState(false);
  const t = UI_TEXT[lang];
  const countryName = getCountryDisplayName(country, lang);
  const localizedText = useLocalizedPolityText(country, lang);

  const regimeRaw = REGIME_TYPE_OPTIONS.find((r) => r.id === country.regimeType)!;
  const regimeOpt = getRegimeOption(country.regimeType, lang);

  const handleShare = async () => {
    const text = buildShareText(session, lang);
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    } catch {
      window.prompt(t.shareResults, text);
    }
  };

  return (
    <div className="animate-reveal space-y-5">
      {/* Finale Header */}
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <div>
          <h3 className="font-serif-editorial rh-text-heading font-bold">
            {t.dossierTitle} — {countryName}
          </h3>
          <p
            className="mt-0.5 inline-flex items-center gap-1.5 rh-text-sm rh-tabular font-semibold"
            style={{ color: 'var(--success)' }}
          >
            <Award className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{t.dossierCompleteBadge(poliSciScore, 6)}</span>
          </p>
        </div>

        <button
          type="button"
          onClick={onReviewRounds}
          className="inline-flex items-center gap-1 rh-text-sm font-medium transition-opacity duration-[160ms] hover:opacity-75 cursor-pointer"
          style={{ color: 'var(--text-secondary)' }}
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          {t.dossierReviewRounds.replace('← ', '')}
        </button>
      </div>

      {/* Comparative Politics 2-Column Hairline Ledger */}
      <dl
        className="grid grid-cols-1 sm:grid-cols-2 border-t"
        style={{ borderColor: 'var(--border-subtle)' }}
      >
        <DossierField
          label={t.titleForm}
          value={getFormOption(country.formOfState, lang).label}
          subValue={`${t.headOfState}: ${localizedText.headOfStateTitle}`}
        />

        <DossierField
          label={t.titleSystem}
          value={getSystemOption(country.systemOfGovernment, lang).label}
        />

        <DossierField
          label={t.titleRegime}
          value={regimeOpt.label}
          swatchColor={regimeRaw.colorVar}
        />

        <DossierField
          label={t.titleStructure}
          value={`${getTerritorialOption(country.territorialStructure, lang).shortLabel} · ${getLegislatureOption(country.legislature, lang).label}`}
          subValue={country.legislatureName}
        />

        <DossierField
          label={t.titleElectoral}
          value={`${getElectoralOption(country.electoralSystem, lang).shortLabel} · ${getPartyOption(country.partySystem, lang).shortLabel}`}
        />

        <DossierField
          label={t.titleBlocs}
          value={
            country.blocs.length > 0
              ? country.blocs.map((id) => getBlocLabel(id, lang).name).join(' · ')
              : t.noneTrackedBlocs
          }
        />
      </dl>

      {/* Scholarly Field Note */}
      <div
        className="border-l-2 pl-4 py-1"
        style={{
          borderLeftColor: 'var(--accent-gold)',
          color: 'var(--text-secondary)',
        }}
      >
        <h4
          className="mb-1 rh-text-sm font-semibold"
          style={{ color: 'var(--accent-gold)' }}
        >
          {t.fieldNoteTitle}
        </h4>
        <p className="max-w-[65ch] rh-text-body leading-relaxed">
          {localizedText.poliSciNote}
        </p>
      </div>

      {/* Closure CTAs (1 Primary CTA + 1 Secondary CTA) */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1">
        <button
          type="button"
          onClick={handleShare}
          className="rh-btn-primary px-4 py-2.5"
        >
          {copied ? <Check className="h-4 w-4" aria-hidden="true" /> : <Share2 className="h-4 w-4" aria-hidden="true" />}
          {copied ? t.copiedResults : t.shareResults}
        </button>

        <button
          type="button"
          onClick={onPlayPractice}
          className="rh-btn-secondary px-4 py-2.5"
        >
          <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
          {session.mode === 'daily' ? t.playPractice : t.nextPractice}
        </button>
      </div>
    </div>
  );
}

function DossierField({
  label,
  value,
  subValue,
  swatchColor,
}: {
  label: string;
  value: string;
  subValue?: string;
  swatchColor?: string;
}) {
  return (
    <div
      className="border-b py-3 sm:odd:pr-4 sm:even:pl-4 sm:even:border-l"
      style={{ borderColor: 'var(--border-subtle)' }}
    >
      <dt
        className="rh-text-sm font-medium"
        style={{ color: 'var(--text-muted)' }}
      >
        {label}
      </dt>
      <dd className="mt-1 space-y-0.5">
        {swatchColor ? (
          <p className="inline-flex items-center gap-2 rh-text-body font-semibold leading-snug">
            <span
              className="h-2.5 w-2.5 shrink-0 rounded-[2px]"
              style={{ backgroundColor: swatchColor }}
              aria-hidden="true"
            />
            <span>{value}</span>
          </p>
        ) : (
          <p className="rh-text-body font-semibold leading-snug">{value}</p>
        )}
        {subValue && (
          <p className="rh-text-sm leading-snug" style={{ color: 'var(--text-secondary)' }}>
            {subValue}
          </p>
        )}
      </dd>
    </div>
  );
}
