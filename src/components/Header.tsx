import {
  BarChart3,
  BookOpen,
  HelpCircle,
  Moon,
  RefreshCw,
  Settings,
  Sun,
} from 'lucide-react';
import { REGION_LABELS, UI_TEXT } from '../i18n/translations';
import type { GameMode, Language, RegionFilter } from '../types/polity';

const REGIONS: RegionFilter[] = ['All', 'Europe', 'Americas', 'Asia', 'Africa', 'Oceania'];

/** Whisper-quiet Rhizome parent node-network glyph (1.5px stroke) */
function RhizomeColophonGlyph() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-3.5 w-3.5 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="5" cy="12" r="2" />
      <circle cx="13" cy="6.5" r="2" />
      <circle cx="13" cy="17.5" r="2" />
      <circle cx="19.5" cy="12" r="1.75" style={{ stroke: 'var(--accent-gold)' }} />
      <path d="M7 11 11.2 7.8M7 13l4.2 3.2M14.8 7.6 18 10.7M14.8 16.4 18 13.3" />
    </svg>
  );
}

/** Custom PoliWorldle geometric bookplate sigil (viewBox 0 0 32 32, 1.5px stroke) */
function PoliWorldleSigil() {
  return (
    <svg
      viewBox="0 0 32 32"
      className="h-6 w-6"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {/* Outer cartographic meridian sphere */}
      <circle cx="16" cy="16" r="11.5" />
      {/* Prime meridian ellipse */}
      <ellipse cx="16" cy="16" rx="5.2" ry="11.5" />
      {/* Equator & constitutional balance crossbars */}
      <line x1="4.5" y1="16" x2="27.5" y2="16" />
      <path d="M6.8 10.5h18.4M6.8 21.5h18.4" strokeOpacity="0.55" />
      {/* Center zenith diamond in imprint brass */}
      <polygon
        points="16,12.8 19.2,16 16,19.2 12.8,16"
        style={{ stroke: 'var(--accent-gold)', fill: 'var(--bg-surface)' }}
      />
    </svg>
  );
}

interface HeaderProps {
  mode: GameMode;
  puzzleNumber?: number;
  regionFilter: RegionFilter;
  theme: 'light' | 'dark';
  lang: Language;
  onModeChange: (mode: GameMode) => void;
  onRegionChange: (region: RegionFilter) => void;
  onNewPractice: () => void;
  onToggleTheme: () => void;
  onChangeLang: (lang: Language) => void;
  onOpenModal: (modal: 'help' | 'glossary' | 'stats' | 'settings') => void;
}

export function Header({
  mode,
  puzzleNumber,
  regionFilter,
  theme,
  lang,
  onModeChange,
  onRegionChange,
  onNewPractice,
  onToggleTheme,
  onChangeLang,
  onOpenModal,
}: HeaderProps) {
  const t = UI_TEXT[lang];

  return (
    <header
      className="sticky top-0 z-30 border-b backdrop-blur-md"
      style={{
        backgroundColor: 'color-mix(in srgb, var(--bg-canvas) 92%, transparent)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      {/* Whisper-quiet Rhizome Parent Colophon Band */}
      <div
        className="border-b"
        style={{
          borderColor: 'color-mix(in srgb, var(--border-subtle) 75%, transparent)',
          backgroundColor: 'color-mix(in srgb, var(--bg-muted) 55%, var(--bg-canvas))',
        }}
      >
        <div className="mx-auto flex max-w-2xl items-center justify-between gap-2 px-3 sm:px-4 py-1">
          <div
            className="flex min-w-0 items-center gap-1.5 text-[10px] font-semibold tracking-[0.14em] uppercase"
            style={{ color: 'var(--text-muted)' }}
          >
            <RhizomeColophonGlyph />
            <span className="truncate">
              Rhizome
              <span className="hidden xs:inline sm:inline"> · </span>
              <span className="hidden sm:inline">
                {lang === 'ro' ? 'Artefact Epistemic de Științe Politice' : 'Political Science Epistemic Artifact'}
              </span>
            </span>
          </div>

          {/* Compact EN / RO Language Switcher */}
          <div
            className="inline-flex shrink-0 rounded-sm border p-0.5"
            style={{
              backgroundColor: 'var(--bg-muted)',
              borderColor: 'var(--border-subtle)',
            }}
            role="group"
            aria-label={t.settingLanguage}
          >
            {(['en', 'ro'] as const).map((code) => (
              <button
                key={code}
                type="button"
                aria-pressed={lang === code}
                onClick={() => onChangeLang(code)}
                className="rounded-[2px] px-1.5 py-0.5 text-[10px] font-extrabold uppercase transition cursor-pointer"
                style={
                  lang === code
                    ? {
                        backgroundColor: 'var(--bg-surface)',
                        color: 'var(--text-primary)',
                        boxShadow: '0 1px 2px rgba(0,0,0,0.08)',
                      }
                    : { color: 'var(--text-muted)' }
                }
              >
                {code}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Masthead & Controls */}
      <div className="mx-auto max-w-2xl px-3 sm:px-4 py-2.5 sm:py-3">
        <div className="flex items-center justify-between gap-2">
          {/* Brand Masthead */}
          <div className="flex min-w-0 items-center gap-2 sm:gap-2.5">
            <div
              className="flex h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-sm border"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-strong)',
                color: 'var(--accent-primary)',
              }}
            >
              <PoliWorldleSigil />
            </div>
            <div className="min-w-0">
              <h1 className="font-serif-editorial truncate text-lg sm:text-2xl font-bold tracking-tight leading-none">
                POLI<span style={{ color: 'var(--accent-gold)' }}>WORLDLE</span>
              </h1>
              <p
                className="truncate text-[10px] sm:text-[11px] font-medium tracking-wide uppercase"
                style={{ color: 'var(--text-muted)' }}
              >
                {t.subtitle}
              </p>
            </div>
          </div>

          {/* Utility Actions */}
          <div className="flex shrink-0 items-center gap-0.5 sm:gap-1">
            <button
              type="button"
              onClick={() => onOpenModal('glossary')}
              title={t.glossaryTitle}
              aria-label={t.glossaryTitle}
              className="flex items-center gap-1 rounded-sm border px-2 py-1.5 sm:px-2.5 sm:py-1.5 text-xs font-semibold transition hover:opacity-80 cursor-pointer"
              style={{
                backgroundColor: 'var(--bg-muted)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)',
              }}
            >
              <BookOpen className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">{t.glossary}</span>
            </button>
            <button
              type="button"
              onClick={() => onOpenModal('help')}
              title={t.helpTitle}
              aria-label={t.helpTitle}
              className="rounded-sm p-1.5 sm:p-2 transition hover:opacity-75 cursor-pointer"
              style={{ color: 'var(--text-secondary)' }}
            >
              <HelpCircle className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onOpenModal('stats')}
              title={t.statsTitle}
              aria-label={t.statsTitle}
              className="rounded-sm p-1.5 sm:p-2 transition hover:opacity-75 cursor-pointer"
              style={{ color: 'var(--text-secondary)' }}
            >
              <BarChart3 className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={onToggleTheme}
              title={theme === 'dark' ? t.themeLight : t.themeDark}
              aria-label={theme === 'dark' ? t.themeLight : t.themeDark}
              className="rounded-sm p-1.5 sm:p-2 transition hover:opacity-75 cursor-pointer"
              style={{ color: 'var(--text-secondary)' }}
            >
              {theme === 'dark' ? (
                <Sun className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" />
              ) : (
                <Moon className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" />
              )}
            </button>
            <button
              type="button"
              onClick={() => onOpenModal('settings')}
              title={t.settingsTitle}
              aria-label={t.settingsTitle}
              className="rounded-sm p-1.5 sm:p-2 transition hover:opacity-75 cursor-pointer"
              style={{ color: 'var(--text-secondary)' }}
            >
              <Settings className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Mode Switcher & Practice Controls */}
        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
          <div
            className="inline-flex rounded-sm p-0.5 border"
            style={{
              backgroundColor: 'var(--bg-muted)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            <button
              type="button"
              aria-pressed={mode === 'daily'}
              onClick={() => onModeChange('daily')}
              className="rounded-[2px] px-3 py-1 text-xs font-semibold transition cursor-pointer"
              style={
                mode === 'daily'
                  ? {
                      backgroundColor: 'var(--bg-surface)',
                      color: 'var(--text-primary)',
                      boxShadow: '0 1px 2px rgba(0,0,0,0.08)',
                    }
                  : { color: 'var(--text-muted)' }
              }
            >
              {t.daily} {puzzleNumber ? `#${puzzleNumber}` : ''}
            </button>
            <button
              type="button"
              aria-pressed={mode === 'practice'}
              onClick={() => onModeChange('practice')}
              className="rounded-[2px] px-3 py-1 text-xs font-semibold transition cursor-pointer"
              style={
                mode === 'practice'
                  ? {
                      backgroundColor: 'var(--bg-surface)',
                      color: 'var(--text-primary)',
                      boxShadow: '0 1px 2px rgba(0,0,0,0.08)',
                    }
                  : { color: 'var(--text-muted)' }
              }
            >
              {t.practiceMode}
            </button>
          </div>

          {mode === 'practice' && (
            <div className="flex items-center gap-2">
              <select
                aria-label="Filter Practice Region"
                value={regionFilter}
                onChange={(e) => onRegionChange(e.target.value as RegionFilter)}
                className="rounded-sm border px-2.5 py-1 text-xs font-semibold outline-none cursor-pointer"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-primary)',
                }}
              >
                {REGIONS.map((r) => (
                  <option key={r} value={r}>
                    {REGION_LABELS[lang][r]}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={onNewPractice}
                className="inline-flex items-center gap-1 rounded-sm px-2.5 py-1 text-xs font-semibold transition hover:opacity-90 cursor-pointer"
                style={{
                  backgroundColor: 'var(--accent-primary)',
                  color: 'var(--on-accent)',
                }}
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                {t.newBtn}
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
