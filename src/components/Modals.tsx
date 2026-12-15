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
      className="rh-dialog animate-reveal rounded-2xl shadow-2xl"
    >
      <div className="flex max-h-[86vh] flex-col">
        <div
          className="flex items-center justify-between border-b px-5 py-3.5"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <h2 id={titleId} className="font-serif-editorial text-xl font-bold">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1.5 transition hover:opacity-75 cursor-pointer"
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
      <div className="space-y-4 text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
        <p>{t.helpIntro}</p>

        <div className="space-y-2">
          <h3 className="text-xs font-extrabold uppercase tracking-wider" style={{ color: 'var(--accent-gold)' }}>
            {t.helpPhase1Title}
          </h3>
          <p>{t.helpPhase1Body}</p>
          <div
            className="rounded-xl border p-3 text-xs font-mono-data"
            style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
          >
            {lang === 'ro'
              ? '🇩🇪 Germania · 878 km · ↙️ · 🟩🟩🟩🟩🟨 96%'
              : '🇩🇪 Germany · 878 km · ↙️ · 🟩🟩🟩🟩🟨 96%'}
          </div>
        </div>

        <div className="space-y-2">
          <h3 className="text-xs font-extrabold uppercase tracking-wider" style={{ color: 'var(--accent-gold)' }}>
            {t.helpPhase2Title}
          </h3>
          <ol className="list-decimal space-y-1 pl-5 text-xs">
            <li><strong>{t.titleForm}</strong></li>
            <li><strong>{t.titleSystem}</strong></li>
            <li><strong>{t.titleRegime}</strong></li>
            <li><strong>{t.titleStructure}</strong></li>
            <li><strong>{t.titleElectoral}</strong></li>
            <li><strong>{t.titleBlocs}</strong> → <strong>{t.dossierTitle}</strong></li>
          </ol>
          <p className="text-xs pt-1">{t.helpTip}</p>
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
        <div className="flex flex-wrap gap-1.5">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSection(tab.id)}
              className="rounded-lg border px-2.5 py-1 text-xs font-bold transition cursor-pointer"
              style={{
                backgroundColor: section === tab.id ? 'var(--accent-primary)' : 'var(--bg-muted)',
                borderColor: section === tab.id ? 'var(--accent-primary)' : 'var(--border-subtle)',
                color: section === tab.id ? 'var(--on-accent)' : 'var(--text-primary)',
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {section === 'regimes' && (
          <div className="space-y-2.5">
            <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
              {t.glossaryRegimesIntro}
            </p>
            {REGIME_TYPE_OPTIONS.map((raw) => {
              const o = getRegimeOption(raw.id, lang);
              return (
                <div
                  key={raw.id}
                  className="rounded-xl border p-3"
                  style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
                >
                  <div className="flex items-center gap-2">
                    <span className={`h-2.5 w-2.5 rounded-full ${raw.colorClass}`} />
                    <span className="text-sm font-bold">{o.label}</span>
                  </div>
                  <p className="mt-1 text-xs" style={{ color: 'var(--text-secondary)' }}>
                    {o.description}
                  </p>
                </div>
              );
            })}
          </div>
        )}

        {section === 'forms' && (
          <div className="space-y-2.5">
            {FORM_OF_STATE_OPTIONS.map((raw) => {
              const o = getFormOption(raw.id, lang);
              return (
                <div
                  key={raw.id}
                  className="rounded-xl border p-3"
                  style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
                >
                  <div className="text-sm font-bold">{o.label}</div>
                  <p className="mt-1 text-xs" style={{ color: 'var(--text-secondary)' }}>
                    {o.description}
                  </p>
                </div>
              );
            })}
          </div>
        )}

        {section === 'systems' && (
          <div className="space-y-2.5">
            {SYSTEM_OF_GOV_OPTIONS.map((raw) => {
              const o = getSystemOption(raw.id, lang);
              return (
                <div
                  key={raw.id}
                  className="rounded-xl border p-3"
                  style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
                >
                  <div className="text-sm font-bold">{o.label}</div>
                  <p className="mt-1 text-xs" style={{ color: 'var(--text-secondary)' }}>
                    {o.description}
                  </p>
                </div>
              );
            })}
          </div>
        )}

        {section === 'institutions' && (
          <div className="space-y-4">
            <div className="space-y-2">
              <h4 className="text-xs font-extrabold uppercase tracking-wider" style={{ color: 'var(--accent-gold)' }}>
                {t.labelTerritorial}
              </h4>
              {TERRITORIAL_OPTIONS.map((raw) => {
                const o = getTerritorialOption(raw.id, lang);
                return (
                  <div key={raw.id} className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                    <strong style={{ color: 'var(--text-primary)' }}>{o.label}:</strong> {o.description}
                  </div>
                );
              })}
            </div>
            <div className="space-y-2">
              <h4 className="text-xs font-extrabold uppercase tracking-wider" style={{ color: 'var(--accent-gold)' }}>
                {t.labelLegislature} & {t.labelElectoral}
              </h4>
              {LEGISLATURE_OPTIONS.map((raw) => {
                const o = getLegislatureOption(raw.id, lang);
                return (
                  <div key={raw.id} className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                    <strong style={{ color: 'var(--text-primary)' }}>{o.label}:</strong> {o.description}
                  </div>
                );
              })}
              {ELECTORAL_OPTIONS.map((raw) => {
                const o = getElectoralOption(raw.id, lang);
                return (
                  <div key={raw.id} className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                    <strong style={{ color: 'var(--text-primary)' }}>{o.label}:</strong> {o.description}
                  </div>
                );
              })}
              {PARTY_SYSTEM_OPTIONS.map((raw) => {
                const o = getPartyOption(raw.id, lang);
                return (
                  <div key={raw.id} className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                    <strong style={{ color: 'var(--text-primary)' }}>{o.label}:</strong> {o.description}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {section === 'blocs' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {(Object.keys(BLOC_METADATA) as BlocId[]).map((id) => {
              const meta = getBlocLabel(id, lang);
              return (
                <div
                  key={id}
                  className="rounded-xl border p-2.5 text-xs"
                  style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
                >
                  <div className="font-bold">{meta.name}</div>
                  <div style={{ color: 'var(--text-secondary)' }}>{meta.fullName}</div>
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
        <div className="grid grid-cols-4 gap-2 text-center">
          {[
            { label: t.statPlayed, value: stats.gamesPlayed },
            { label: t.statWinPct, value: `${winPct}%` },
            { label: t.statStreak, value: stats.currentStreak },
            { label: t.statBestStreak, value: stats.maxStreak },
          ].map((kpi) => (
            <div
              key={kpi.label}
              className="rounded-xl border p-3"
              style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
            >
              <div className="font-mono-data text-2xl font-bold">{kpi.value}</div>
              <div className="text-[10px] font-semibold uppercase" style={{ color: 'var(--text-muted)' }}>
                {kpi.label}
              </div>
            </div>
          ))}
        </div>

        <div>
          <h3 className="mb-2 text-xs font-extrabold uppercase tracking-wider" style={{ color: 'var(--accent-gold)' }}>
            {t.statGuessDist}
          </h3>
          <div className="space-y-1.5">
            {([1, 2, 3, 4, 5, 6] as const).map((n) => {
              const count = stats.guessDistribution[n] || 0;
              const width = Math.max(8, Math.round((count / maxDist) * 100));
              return (
                <div key={n} className="flex items-center gap-2 text-xs font-mono-data">
                  <span className="w-4 font-bold">{n}</span>
                  <div className="flex-1 rounded-md overflow-hidden" style={{ backgroundColor: 'var(--bg-muted)' }}>
                    <div
                      className="rounded-md px-2 py-0.5 text-right text-[11px] font-bold text-white transition-all"
                      style={{
                        width: `${count > 0 ? width : 0}%`,
                        minWidth: count > 0 ? '26px' : '0px',
                        backgroundColor: 'var(--accent-primary)',
                      }}
                    >
                      {count > 0 ? count : ''}
                    </div>
                  </div>
                  {count === 0 && (
                    <span className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                      0
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div>
          <h3 className="mb-2 text-xs font-extrabold uppercase tracking-wider" style={{ color: 'var(--accent-gold)' }}>
            {t.statMastery}
          </h3>
          <div className="space-y-2">
            {categoryLabels.map(({ key, label }) => {
              const s = stats.categoryStats[key];
              const pct = s.total > 0 ? Math.round((s.correct / s.total) * 100) : 0;
              return (
                <div key={key} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold">{label}</span>
                    <span className="font-mono-data" style={{ color: 'var(--text-secondary)' }}>
                      {s.total > 0 ? `${pct}% (${s.correct}/${s.total})` : '—'}
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full" style={{ backgroundColor: 'var(--bg-muted)' }}>
                    <div
                      className="h-full rounded-full transition-all"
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
      <div className="space-y-4">
        {/* Language */}
        <div
          className="flex items-center justify-between gap-3 rounded-xl border p-3.5"
          style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-canvas)' }}
        >
          <div>
            <div className="text-sm font-bold">{t.settingLanguage}</div>
            <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>
              {t.settingLanguageDesc}
            </div>
          </div>
          <div className="inline-flex shrink-0 rounded-lg border p-0.5" style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-muted)' }}>
            {([
              { id: 'en', label: 'EN' },
              { id: 'ro', label: 'RO' },
            ] as const).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onChange({ ...settings, lang: item.id })}
                className="rounded-md px-3 py-1 text-xs font-bold uppercase cursor-pointer"
                style={
                  settings.lang === item.id
                    ? { backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)' }
                    : { color: 'var(--text-muted)' }
                }
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {/* Distance Unit */}
        <div
          className="flex items-center justify-between gap-3 rounded-xl border p-3.5"
          style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-canvas)' }}
        >
          <div>
            <div className="text-sm font-bold">{t.settingUnit}</div>
            <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>
              {t.settingUnitDesc}
            </div>
          </div>
          <div className="inline-flex shrink-0 rounded-lg border p-0.5" style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-muted)' }}>
            {(['km', 'mi'] as const).map((unit) => (
              <button
                key={unit}
                type="button"
                onClick={() => onChange({ ...settings, unit })}
                className="rounded-md px-3 py-1 text-xs font-bold uppercase cursor-pointer"
                style={
                  settings.unit === unit
                    ? { backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)' }
                    : { color: 'var(--text-muted)' }
                }
              >
                {unit}
              </button>
            ))}
          </div>
        </div>

        {/* Theme */}
        <div
          className="flex items-center justify-between gap-3 rounded-xl border p-3.5"
          style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-canvas)' }}
        >
          <div>
            <div className="text-sm font-bold">{t.settingTheme}</div>
            <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>
              {t.settingThemeDesc}
            </div>
          </div>
          <div className="inline-flex shrink-0 rounded-lg border p-0.5" style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-muted)' }}>
            {([
              { id: 'light', label: t.themeLight },
              { id: 'dark', label: t.themeDark },
            ] as const).map((theme) => (
              <button
                key={theme.id}
                type="button"
                onClick={() => onChange({ ...settings, theme: theme.id })}
                className="rounded-md px-3 py-1 text-xs font-bold cursor-pointer"
                style={
                  settings.theme === theme.id
                    ? { backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)' }
                    : { color: 'var(--text-muted)' }
                }
              >
                {theme.label}
              </button>
            ))}
          </div>
        </div>

        {/* Rotate Silhouette */}
        <div
          className="flex items-center justify-between gap-3 rounded-xl border p-3.5"
          style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-canvas)' }}
        >
          <div>
            <div className="text-sm font-bold">{t.settingRotate}</div>
            <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>
              {t.settingRotateDesc}
            </div>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={settings.rotateSilhouette}
            onClick={() =>
              onChange({ ...settings, rotateSilhouette: !settings.rotateSilhouette })
            }
            className="relative h-6 w-11 shrink-0 rounded-full transition cursor-pointer"
            style={{
              backgroundColor: settings.rotateSilhouette
                ? 'var(--accent-primary)'
                : 'var(--border-strong)',
            }}
          >
            <span
              className="block h-4 w-4 rounded-full bg-white shadow-xs transition-transform"
              style={{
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
