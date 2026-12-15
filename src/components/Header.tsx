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

/** Minimal inline cartographic meridian mark (22x22, 1.5px stroke) */
function PoliWorldleMark() {
  return (
    <svg
      viewBox="0 0 32 32"
      className="h-[22px] w-[22px] shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="16" cy="16" r="11.5" />
      <ellipse cx="16" cy="16" rx="5.2" ry="11.5" />
      <line x1="4.5" y1="16" x2="27.5" y2="16" />
      <path d="M6.8 10.5h18.4M6.8 21.5h18.4" strokeOpacity="0.55" />
      <polygon
        points="16,12.8 19.2,16 16,19.2 12.8,16"
        style={{ stroke: 'var(--accent-gold)', fill: 'var(--bg-canvas)' }}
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
        backgroundColor: 'color-mix(in srgb, var(--bg-canvas) 94%, transparent)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      <div className="mx-auto max-w-2xl px-3 sm:px-4 py-2.5 sm:py-3">
        {/* Row 1: Unboxed Editorial Masthead + Utility Actions */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2 sm:gap-2.5">
            <span style={{ color: 'var(--accent-text)' }}>
              <PoliWorldleMark />
            </span>
            <h1 className="font-serif-editorial shrink-0 text-[1.35rem] sm:text-[1.6rem] font-bold tracking-[-0.03em] leading-none">
              Poli<span style={{ color: 'var(--accent-gold)' }}>Worldle</span>
            </h1>
            <span
              className="hidden sm:inline truncate border-l pl-2.5 rh-text-sm"
              style={{
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-muted)',
              }}
            >
              {t.subtitle}
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-0.5 sm:gap-1">
            <button
              type="button"
              onClick={() => onOpenModal('glossary')}
              title={t.glossaryTitle}
              aria-label={t.glossaryTitle}
              className="inline-flex items-center gap-1.5 rounded-[4px] px-2 py-1.5 rh-text-sm font-medium cursor-pointer transition-[color,background-color] duration-[160ms] hover:bg-[var(--bg-muted)]"
              style={{ color: 'var(--text-primary)' }}
            >
              <BookOpen className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">{t.glossary}</span>
            </button>
            <button
              type="button"
              onClick={() => onOpenModal('help')}
              title={t.helpTitle}
              aria-label={t.helpTitle}
              className="rounded-[4px] p-1.5 sm:p-2 cursor-pointer transition-[color,background-color] duration-[160ms] hover:bg-[var(--bg-muted)]"
              style={{ color: 'var(--text-secondary)' }}
            >
              <HelpCircle className="h-4 w-4 sm:h-[18px] sm:w-[18px]" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onOpenModal('stats')}
              title={t.statsTitle}
              aria-label={t.statsTitle}
              className="rounded-[4px] p-1.5 sm:p-2 cursor-pointer transition-[color,background-color] duration-[160ms] hover:bg-[var(--bg-muted)]"
              style={{ color: 'var(--text-secondary)' }}
            >
              <BarChart3 className="h-4 w-4 sm:h-[18px] sm:w-[18px]" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={onToggleTheme}
              title={theme === 'dark' ? t.themeLight : t.themeDark}
              aria-label={theme === 'dark' ? t.themeLight : t.themeDark}
              className="rounded-[4px] p-1.5 sm:p-2 cursor-pointer transition-[color,background-color] duration-[160ms] hover:bg-[var(--bg-muted)]"
              style={{ color: 'var(--text-secondary)' }}
            >
              {theme === 'dark' ? (
                <Sun className="h-4 w-4 sm:h-[18px] sm:w-[18px]" aria-hidden="true" />
              ) : (
                <Moon className="h-4 w-4 sm:h-[18px] sm:w-[18px]" aria-hidden="true" />
              )}
            </button>
            <button
              type="button"
              onClick={() => onOpenModal('settings')}
              title={t.settingsTitle}
              aria-label={t.settingsTitle}
              className="rounded-[4px] p-1.5 sm:p-2 cursor-pointer transition-[color,background-color] duration-[160ms] hover:bg-[var(--bg-muted)]"
              style={{ color: 'var(--text-secondary)' }}
            >
              <Settings className="h-4 w-4 sm:h-[18px] sm:w-[18px]" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Row 2: Connected Mode Segmented Control, Practice Controls, & EN/RO Switcher */}
        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2 min-w-0">
            <div className="rh-segmented" role="group" aria-label="Game mode">
              <button
                type="button"
                aria-pressed={mode === 'daily'}
                onClick={() => onModeChange('daily')}
                className="rh-segmented-btn rh-tabular"
              >
                {t.daily} {puzzleNumber ? `#${puzzleNumber}` : ''}
              </button>
              <button
                type="button"
                aria-pressed={mode === 'practice'}
                onClick={() => onModeChange('practice')}
                className="rh-segmented-btn"
              >
                {t.practiceMode}
              </button>
            </div>

            {mode === 'practice' && (
              <div className="flex items-center gap-1.5 min-w-0">
                <select
                  aria-label="Filter practice region"
                  value={regionFilter}
                  onChange={(e) => onRegionChange(e.target.value as RegionFilter)}
                  className="max-w-[165px] sm:max-w-none rounded-[4px] border px-2 py-1 rh-text-sm font-medium outline-none cursor-pointer"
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
                  className="rh-btn-primary px-2.5 py-1"
                >
                  <RefreshCw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  {t.newBtn}
                </button>
              </div>
            )}
          </div>

          {/* Connected EN / RO Language Segmented Control */}
          <div
            className="rh-segmented shrink-0"
            role="group"
            aria-label={t.settingLanguage}
          >
            {(['en', 'ro'] as const).map((code) => (
              <button
                key={code}
                type="button"
                aria-pressed={lang === code}
                onClick={() => onChangeLang(code)}
                className="rh-segmented-btn"
              >
                {code === 'en' ? 'EN' : 'RO'}
              </button>
            ))}
          </div>
        </div>
      </div>
    </header>
  );
}
