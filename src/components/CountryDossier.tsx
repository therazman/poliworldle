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
    <div className="animate-reveal space-y-4">
      {/* Celebratory Finale Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border"
            style={{
              backgroundColor: 'color-mix(in srgb, var(--accent-gold) 16%, var(--bg-surface))',
              borderColor: 'color-mix(in srgb, var(--accent-gold) 45%, transparent)',
              color: 'var(--accent-gold)',
            }}
          >
            <Award className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-serif-editorial text-xl font-bold leading-tight">
              {t.dossierTitle} — {countryName}
            </h3>
            <span
              className="font-mono-data inline-block text-xs font-bold"
              style={{ color: 'var(--success)' }}
            >
              {t.dossierCompleteBadge(poliSciScore, 6)}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={onReviewRounds}
          className="inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-bold transition hover:opacity-85 cursor-pointer"
          style={{
            backgroundColor: 'var(--bg-muted)',
            borderColor: 'var(--border-subtle)',
            color: 'var(--text-secondary)',
          }}
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          {t.dossierReviewRounds.replace('← ', '')}
        </button>
      </div>

      {/* Full Comparative Politics Profile */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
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
          badgeClass={regimeRaw.badgeBg}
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
      </div>

      {/* Scholarly Field Note */}
      <div
        className="rounded-xl border p-3.5 text-xs leading-relaxed"
        style={{
          backgroundColor: 'var(--bg-canvas)',
          borderColor: 'var(--border-subtle)',
          color: 'var(--text-secondary)',
        }}
      >
        <span
          className="mb-1 block text-[10px] font-extrabold uppercase tracking-wider"
          style={{ color: 'var(--accent-gold)' }}
        >
          {t.fieldNoteTitle}
        </span>
        {localizedText.poliSciNote}
      </div>

      {/* Closure CTAs */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1">
        <button
          type="button"
          onClick={handleShare}
          className="inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold shadow-xs transition hover:opacity-90 cursor-pointer"
          style={{
            backgroundColor: 'var(--tile-green)',
            color: 'var(--on-accent)',
          }}
        >
          {copied ? <Check className="h-4 w-4" aria-hidden="true" /> : <Share2 className="h-4 w-4" aria-hidden="true" />}
          {copied ? t.copiedResults : t.shareResults}
        </button>

        <button
          type="button"
          onClick={onPlayPractice}
          className="inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold shadow-xs transition hover:opacity-90 cursor-pointer"
          style={{
            backgroundColor: 'var(--accent-primary)',
            color: 'var(--on-accent)',
          }}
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
  badgeClass,
}: {
  label: string;
  value: string;
  subValue?: string;
  badgeClass?: string;
}) {
  return (
    <div
      className="rounded-xl border p-3"
      style={{
        backgroundColor: 'var(--bg-canvas)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      <div
        className="text-[10px] font-extrabold uppercase tracking-wider"
        style={{ color: 'var(--text-muted)' }}
      >
        {label}
      </div>
      <div className="mt-1 space-y-1">
        {badgeClass ? (
          <span className={`inline-block rounded-md border px-2 py-0.5 text-xs font-bold ${badgeClass}`}>
            {value}
          </span>
        ) : (
          <p className="text-sm font-bold leading-snug">{value}</p>
        )}
        {subValue && (
          <p className="text-[11px] leading-snug" style={{ color: 'var(--text-secondary)' }}>
            {subValue}
          </p>
        )}
      </div>
    </div>
  );
}
