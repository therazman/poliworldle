import { useEffect, useId, useRef, useState } from 'react';
import { X } from 'lucide-react';
import {
  BLOC_METADATA,
  ELECTORAL_OPTIONS,
  FORM_OF_STATE_OPTIONS,
  LEGISLATURE_OPTIONS,
  PARTY_SYSTEM_OPTIONS,
  REGIME_TYPE_OPTIONS,
  SYSTEM_OF_GOV_OPTIONS,
  TERRITORIAL_OPTIONS,
} from '../data/polity';
import {
  getBlocLabel,
  getElectoralOption,
  getFormOption,
  getLegislatureOption,
  getPartyOption,
  getRegimeOption,
  getSystemOption,
  getTerritorialOption,
  UI_TEXT,
} from '../i18n/translations';
import type { BlocId, Language, UserSettings, UserStats } from '../types/polity';

interface ModalShellProps {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}

function ModalShell({ title, onClose, children }: ModalShellProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const previouslyFocused = document.activeElement as HTMLElement | null;
    if (!dialog.open) {
      dialog.showModal();
    }

    return () => {
      if (dialog.open) {
        dialog.close();
      }
      if (previouslyFocused && typeof previouslyFocused.focus === 'function') {
        previouslyFocused.focus();
      }
    };
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) {
          onClose();
        }
      }}
      className="rh-dialog animate-reveal shadow-2xl"
    >
      <div className="flex max-h-[86vh] flex-col">
        <div
          className="flex items-center justify-between border-b px-5 py-3.5"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <h2 id={titleId} className="font-serif-editorial rh-text-heading font-bold">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-[4px] p-1.5 cursor-pointer transition-[color,background-color] duration-[160ms] hover:bg-[var(--bg-muted)]"
            style={{ color: 'var(--text-secondary)' }}
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
        <div className="overflow-y-auto p-5">{children}</div>
      </div>
    </dialog>
  );
}

export function HelpModal({ lang, onClose }: { lang: Language; onClose: () => void }) {
  const t = UI_TEXT[lang];
  return (
    <ModalShell title={t.helpTitle} onClose={onClose}>
      <div className="space-y-4 max-w-[65ch] rh-text-body" style={{ color: 'var(--text-secondary)' }}>
        <p>{t.helpIntro}</p>

        <div className="space-y-2 border-t pt-3.5" style={{ borderColor: 'var(--border-subtle)' }}>
          <h3 className="rh-text-sm font-semibold" style={{ color: 'var(--accent-gold)' }}>
            {t.helpPhase1Title}
          </h3>
          <p>{t.helpPhase1Body}</p>
          <div
            className="border-l-2 pl-3 py-1 rh-text-sm rh-tabular font-medium"
            style={{
              borderLeftColor: 'var(--accent-gold)',
              color: 'var(--text-primary)',
            }}
          >
            {lang === 'ro'
              ? '🇩🇪 Germania · 878 km · ↙️ · 🟩🟩🟩🟩🟨 96%'
              : '🇩🇪 Germany · 878 km · ↙️ · 🟩🟩🟩🟩🟨 96%'}
          </div>
        </div>

        <div className="space-y-2 border-t pt-3.5" style={{ borderColor: 'var(--border-subtle)' }}>
          <h3 className="rh-text-sm font-semibold" style={{ color: 'var(--accent-gold)' }}>
            {t.helpPhase2Title}
          </h3>
          <ol className="list-decimal space-y-1 pl-5 rh-text-body">
            <li><strong>{t.titleForm}</strong></li>
            <li><strong>{t.titleSystem}</strong></li>
            <li><strong>{t.titleRegime}</strong></li>
            <li><strong>{t.titleStructure}</strong></li>
            <li><strong>{t.titleElectoral}</strong></li>
            <li><strong>{t.titleBlocs}</strong> → <strong>{t.dossierTitle}</strong></li>
          </ol>
          <p className="rh-text-sm pt-1">{t.helpTip}</p>
        </div>
      </div>
    </ModalShell>
  );
}

type GlossarySection = 'forms' | 'systems' | 'regimes' | 'institutions' | 'blocs';

export function GlossaryModal({ lang, onClose }: { lang: Language; onClose: () => void }) {
  const t = UI_TEXT[lang];
  const [section, setSection] = useState<GlossarySection>('regimes');

  const tabs: { id: GlossarySection; label: string }[] = [
    { id: 'forms', label: t.glossaryTabForms },
    { id: 'systems', label: t.glossaryTabSystems },
    { id: 'regimes', label: t.glossaryTabRegimes },
    { id: 'institutions', label: t.glossaryTabInstitutions },
    { id: 'blocs', label: t.glossaryTabBlocs },
  ];

  return (
    <ModalShell title={t.glossaryTitle} onClose={onClose}>
      <div className="space-y-4">
        <div className="rh-tabs" role="tablist" aria-label={t.glossaryTitle}>
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={section === tab.id}
              onClick={() => setSection(tab.id)}
              className="rh-tab shrink-0"
            >
              {tab.label}
            </button>
          ))}
        </div>

        {section === 'regimes' && (
          <div className="space-y-3">
            <p className="rh-text-sm max-w-[65ch]" style={{ color: 'var(--text-secondary)' }}>
              {t.glossaryRegimesIntro}
            </p>
            <div className="divide-y border-y" style={{ borderColor: 'var(--border-subtle)' }}>
              {REGIME_TYPE_OPTIONS.map((raw) => {
                const o = getRegimeOption(raw.id, lang);
                return (
                  <div
                    key={raw.id}
                    className="py-3"
                    style={{ borderColor: 'var(--border-subtle)' }}
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-[2px]"
                        style={{ backgroundColor: raw.colorVar }}
                        aria-hidden="true"
                      />
                      <span className="rh-text-body font-semibold">{o.label}</span>
                    </div>
                    <p className="mt-1 rh-text-sm max-w-[65ch]" style={{ color: 'var(--text-secondary)' }}>
                      {o.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {section === 'forms' && (
          <div className="divide-y border-y" style={{ borderColor: 'var(--border-subtle)' }}>
            {FORM_OF_STATE_OPTIONS.map((raw) => {
              const o = getFormOption(raw.id, lang);
              return (
                <div
                  key={raw.id}
                  className="py-3"
                  style={{ borderColor: 'var(--border-subtle)' }}
                >
                  <div className="rh-text-body font-semibold">{o.label}</div>
                  <p className="mt-1 rh-text-sm max-w-[65ch]" style={{ color: 'var(--text-secondary)' }}>
                    {o.description}
                  </p>
                </div>
              );
            })}
          </div>
        )}

        {section === 'systems' && (
          <div className="divide-y border-y" style={{ borderColor: 'var(--border-subtle)' }}>
            {SYSTEM_OF_GOV_OPTIONS.map((raw) => {
              const o = getSystemOption(raw.id, lang);
              return (
                <div
                  key={raw.id}
                  className="py-3"
                  style={{ borderColor: 'var(--border-subtle)' }}
                >
                  <div className="rh-text-body font-semibold">{o.label}</div>
                  <p className="mt-1 rh-text-sm max-w-[65ch]" style={{ color: 'var(--text-secondary)' }}>
                    {o.description}
                  </p>
                </div>
              );
            })}
          </div>
        )}

        {section === 'institutions' && (
          <div className="divide-y border-y" style={{ borderColor: 'var(--border-subtle)' }}>
            <div className="space-y-2 py-3" style={{ borderColor: 'var(--border-subtle)' }}>
              <h4 className="rh-text-sm font-semibold" style={{ color: 'var(--accent-gold)' }}>
                {t.labelTerritorial}
              </h4>
              {TERRITORIAL_OPTIONS.map((raw) => {
                const o = getTerritorialOption(raw.id, lang);
                return (
                  <div key={raw.id} className="rh-text-sm max-w-[65ch]" style={{ color: 'var(--text-secondary)' }}>
                    <strong style={{ color: 'var(--text-primary)' }}>{o.label}:</strong> {o.description}
                  </div>
                );
              })}
            </div>
            <div className="space-y-2 py-3" style={{ borderColor: 'var(--border-subtle)' }}>
              <h4 className="rh-text-sm font-semibold" style={{ color: 'var(--accent-gold)' }}>
                {t.labelLegislature} &amp; {t.labelElectoral}
              </h4>
              {LEGISLATURE_OPTIONS.map((raw) => {
                const o = getLegislatureOption(raw.id, lang);
                return (
                  <div key={raw.id} className="rh-text-sm max-w-[65ch]" style={{ color: 'var(--text-secondary)' }}>
                    <strong style={{ color: 'var(--text-primary)' }}>{o.label}:</strong> {o.description}
                  </div>
                );
              })}
              {ELECTORAL_OPTIONS.map((raw) => {
                const o = getElectoralOption(raw.id, lang);
                return (
                  <div key={raw.id} className="rh-text-sm max-w-[65ch]" style={{ color: 'var(--text-secondary)' }}>
                    <strong style={{ color: 'var(--text-primary)' }}>{o.label}:</strong> {o.description}
                  </div>
                );
              })}
              {PARTY_SYSTEM_OPTIONS.map((raw) => {
                const o = getPartyOption(raw.id, lang);
                return (
                  <div key={raw.id} className="rh-text-sm max-w-[65ch]" style={{ color: 'var(--text-secondary)' }}>
                    <strong style={{ color: 'var(--text-primary)' }}>{o.label}:</strong> {o.description}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {section === 'blocs' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
            {(Object.keys(BLOC_METADATA) as BlocId[]).map((id) => {
              const meta = getBlocLabel(id, lang);
              return (
                <div
                  key={id}
                  className="border-b py-2.5 sm:odd:pr-4 sm:even:pl-4 sm:even:border-l"
                  style={{ borderColor: 'var(--border-subtle)' }}
                >
                  <div className="rh-text-body font-semibold">{meta.name}</div>
                  <div className="rh-text-sm" style={{ color: 'var(--text-secondary)' }}>{meta.fullName}</div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </ModalShell>
  );
}

export function StatsModal({
  stats,
  lang,
  onClose,
}: {
  stats: UserStats;
  lang: Language;
  onClose: () => void;
}) {
  const t = UI_TEXT[lang];
  const winPct =
    stats.gamesPlayed > 0 ? Math.round((stats.gamesWon / stats.gamesPlayed) * 100) : 0;
  const maxDist = Math.max(1, ...Object.values(stats.guessDistribution));

  const categoryLabels: { key: keyof UserStats['categoryStats']; label: string }[] = [
    { key: 'form', label: t.titleForm },
    { key: 'system', label: t.titleSystem },
    { key: 'regime', label: t.titleRegime },
    { key: 'architecture', label: t.titleStructure },
    { key: 'electoral', label: t.titleElectoral },
    { key: 'blocs', label: t.titleBlocs },
  ];

  return (
    <ModalShell title={t.statsTitle} onClose={onClose}>
      <div className="space-y-6">
        <div
          className="grid grid-cols-2 sm:grid-cols-4 border-y divide-y sm:divide-y-0 sm:divide-x text-center"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          {[
            { label: t.statPlayed, value: stats.gamesPlayed },
            { label: t.statWinPct, value: `${winPct}%` },
            { label: t.statStreak, value: stats.currentStreak },
            { label: t.statBestStreak, value: stats.maxStreak },
          ].map((kpi) => (
            <div
              key={kpi.label}
              className="py-3 px-2"
              style={{ borderColor: 'var(--border-subtle)' }}
            >
              <div className="rh-text-heading rh-tabular font-bold">{kpi.value}</div>
              <div className="rh-text-sm font-medium" style={{ color: 'var(--text-muted)' }}>
                {kpi.label}
              </div>
            </div>
          ))}
        </div>

        <div>
          <h3 className="mb-2.5 rh-text-sm font-semibold" style={{ color: 'var(--accent-gold)' }}>
            {t.statGuessDist}
          </h3>
          <div className="space-y-1.5">
            {([1, 2, 3, 4, 5, 6] as const).map((n) => {
              const count = stats.guessDistribution[n] || 0;
              const width = Math.max(8, Math.round((count / maxDist) * 100));
              return (
                <div key={n} className="flex items-center gap-2 rh-text-sm rh-tabular">
                  <span className="w-4 font-semibold">{n}</span>
                  <div className="flex-1 rounded-[2px] overflow-hidden" style={{ backgroundColor: 'var(--bg-muted)' }}>
                    <div
                      className="rounded-[2px] px-2 py-0.5 text-right rh-text-sm font-semibold transition-[width] duration-[220ms] ease-[var(--rh-ease)]"
                      style={{
                        width: `${count > 0 ? width : 0}%`,
                        minWidth: count > 0 ? '26px' : '0px',
                        backgroundColor: 'var(--accent-primary)',
                        color: 'var(--on-accent)',
                      }}
                    >
                      {count > 0 ? count : ''}
                    </div>
                  </div>
                  {count === 0 && (
                    <span className="rh-text-sm rh-tabular" style={{ color: 'var(--text-muted)' }}>
                      0
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div>
          <h3 className="mb-2.5 rh-text-sm font-semibold" style={{ color: 'var(--accent-gold)' }}>
            {t.statMastery}
          </h3>
          <div className="space-y-2.5">
            {categoryLabels.map(({ key, label }) => {
              const s = stats.categoryStats[key];
              const pct = s.total > 0 ? Math.round((s.correct / s.total) * 100) : 0;
              return (
                <div key={key} className="space-y-1">
                  <div className="flex items-center justify-between rh-text-sm">
                    <span className="font-semibold">{label}</span>
                    <span className="rh-tabular" style={{ color: 'var(--text-secondary)' }}>
                      {s.total > 0 ? `${pct}% (${s.correct}/${s.total})` : '—'}
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-[2px]" style={{ backgroundColor: 'var(--bg-muted)' }}>
                    <div
                      className="h-full rounded-[2px] transition-[width] duration-[220ms] ease-[var(--rh-ease)]"
                      style={{
                        width: `${pct}%`,
                        backgroundColor: 'var(--tile-green)',
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </ModalShell>
  );
}

export function SettingsModal({
  settings,
  onChange,
  onClose,
}: {
  settings: UserSettings;
  onChange: (next: UserSettings) => void;
  onClose: () => void;
}) {
  const t = UI_TEXT[settings.lang];

  return (
    <ModalShell title={t.settingsTitle} onClose={onClose}>
      <div className="divide-y border-y" style={{ borderColor: 'var(--border-subtle)' }}>
        {/* Language */}
        <div
          className="flex items-center justify-between gap-3 py-3.5"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <div>
            <div className="rh-text-body font-semibold">{t.settingLanguage}</div>
            <div className="rh-text-sm" style={{ color: 'var(--text-secondary)' }}>
              {t.settingLanguageDesc}
            </div>
          </div>
          <div className="rh-segmented shrink-0" role="group" aria-label={t.settingLanguage}>
            {([
              { id: 'en', label: 'EN' },
              { id: 'ro', label: 'RO' },
            ] as const).map((item) => (
              <button
                key={item.id}
                type="button"
                aria-pressed={settings.lang === item.id}
                onClick={() => onChange({ ...settings, lang: item.id })}
                className="rh-segmented-btn"
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {/* Distance Unit */}
        <div
          className="flex items-center justify-between gap-3 py-3.5"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <div>
            <div className="rh-text-body font-semibold">{t.settingUnit}</div>
            <div className="rh-text-sm" style={{ color: 'var(--text-secondary)' }}>
              {t.settingUnitDesc}
            </div>
          </div>
          <div className="rh-segmented shrink-0" role="group" aria-label={t.settingUnit}>
            {(['km', 'mi'] as const).map((unit) => (
              <button
                key={unit}
                type="button"
                aria-pressed={settings.unit === unit}
                onClick={() => onChange({ ...settings, unit })}
                className="rh-segmented-btn"
              >
                {unit}
              </button>
            ))}
          </div>
        </div>

        {/* Theme */}
        <div
          className="flex items-center justify-between gap-3 py-3.5"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <div>
            <div className="rh-text-body font-semibold">{t.settingTheme}</div>
            <div className="rh-text-sm" style={{ color: 'var(--text-secondary)' }}>
              {t.settingThemeDesc}
            </div>
          </div>
          <div className="rh-segmented shrink-0" role="group" aria-label={t.settingTheme}>
            {([
              { id: 'light', label: t.themeLight },
              { id: 'dark', label: t.themeDark },
            ] as const).map((theme) => (
              <button
                key={theme.id}
                type="button"
                aria-pressed={settings.theme === theme.id}
                onClick={() => onChange({ ...settings, theme: theme.id })}
                className="rh-segmented-btn"
              >
                {theme.label}
              </button>
            ))}
          </div>
        </div>

        {/* Rotate Silhouette */}
        <div
          className="flex items-center justify-between gap-3 py-3.5"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <div>
            <div className="rh-text-body font-semibold">{t.settingRotate}</div>
            <div className="rh-text-sm" style={{ color: 'var(--text-secondary)' }}>
              {t.settingRotateDesc}
            </div>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={settings.rotateSilhouette}
            aria-label={t.settingRotate}
            onClick={() =>
              onChange({ ...settings, rotateSilhouette: !settings.rotateSilhouette })
            }
            className="relative h-6 w-11 shrink-0 rounded-full transition-[background-color] duration-[160ms] cursor-pointer"
            style={{
              backgroundColor: settings.rotateSilhouette
                ? 'var(--accent-primary)'
                : 'var(--border-strong)',
            }}
          >
            <span
              className="block h-4 w-4 rounded-full shadow-xs transition-transform duration-[160ms]"
              style={{
                backgroundColor: 'var(--on-accent)',
                transform: settings.rotateSilhouette
                  ? 'translateX(24px)'
                  : 'translateX(4px)',
              }}
            />
          </button>
        </div>
      </div>
    </ModalShell>
  );
}
