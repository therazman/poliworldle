import {
  BarChart3,
  BookOpen,
  Compass,
  HelpCircle,
  Moon,
  RefreshCw,
  Settings,
  Sun,
} from 'lucide-react';
import { REGION_LABELS, UI_TEXT } from '../i18n/translations';
import type { GameMode, Language, RegionFilter } from '../types/polity';

const REGIONS: RegionFilter[] = ['All', 'Europe', 'Americas', 'Asia', 'Africa', 'Oceania'];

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
        backgroundColor: 'color-mix(in srgb, var(--bg-canvas) 90%, transparent)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      <div className="mx-auto max-w-2xl px-4 py-3">
        <div className="flex items-center justify-between gap-2">
          {/* Brand Masthead */}
          <div className="flex items-center gap-2.5">
            <div
              className="flex h-9 w-9 items-center justify-center rounded-lg border shadow-xs"
              style={{
                backgroundColor: 'var(--accent-primary)',
                borderColor: 'var(--accent-hover)',
                color: '#ffffff',
              }}
            >
              <Compass className="h-5 w-5" />
            </div>
            <div>
              <h1 className="font-serif-editorial text-2xl font-bold tracking-tight leading-none">
                POLI<span style={{ color: 'var(--accent-gold)' }}>WORLDLE</span>
              </h1>
              <p
                className="text-[11px] font-medium tracking-wide uppercase"
                style={{ color: 'var(--text-muted)' }}
              >
                {t.subtitle}
              </p>
            </div>
          </div>

          {/* Utility Actions */}
          <div className="flex items-center gap-1">
            {/* Compact EN / RO Language Switcher */}
            <div
              className="inline-flex rounded-lg border p-0.5 mr-0.5"
              style={{
                backgroundColor: 'var(--bg-muted)',
                borderColor: 'var(--border-subtle)',
              }}
              role="group"
              aria-label="Language"
            >
              {(['en', 'ro'] as const).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => onChangeLang(code)}
                  className="rounded-md px-2 py-1 text-[11px] font-extrabold uppercase transition cursor-pointer"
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

            <button
              type="button"
              onClick={() => onOpenModal('glossary')}
              title={t.glossaryTitle}
              aria-label={t.glossaryTitle}
              className="flex items-center gap-1 rounded-lg px-2.5 py-2 text-xs font-semibold transition hover:opacity-80 cursor-pointer"
              style={{
                backgroundColor: 'var(--bg-muted)',
                color: 'var(--text-primary)',
              }}
            >
              <BookOpen className="h-4 w-4" />
              <span className="hidden sm:inline">{t.glossary}</span>
            </button>
            <button
              type="button"
              onClick={() => onOpenModal('help')}
              title={t.helpTitle}
              aria-label={t.helpTitle}
              className="rounded-lg p-2 transition hover:opacity-75 cursor-pointer"
              style={{ color: 'var(--text-secondary)' }}
            >
              <HelpCircle className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => onOpenModal('stats')}
              title={t.statsTitle}
              aria-label={t.statsTitle}
              className="rounded-lg p-2 transition hover:opacity-75 cursor-pointer"
              style={{ color: 'var(--text-secondary)' }}
            >
              <BarChart3 className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={onToggleTheme}
              title={theme === 'dark' ? t.themeLight : t.themeDark}
              aria-label="Toggle Theme"
              className="rounded-lg p-2 transition hover:opacity-75 cursor-pointer"
              style={{ color: 'var(--text-secondary)' }}
            >
              {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </button>
            <button
              type="button"
              onClick={() => onOpenModal('settings')}
              title={t.settingsTitle}
              aria-label={t.settingsTitle}
              className="rounded-lg p-2 transition hover:opacity-75 cursor-pointer"
              style={{ color: 'var(--text-secondary)' }}
            >
              <Settings className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Mode Switcher & Practice Controls */}
        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
          <div
            className="inline-flex rounded-lg p-0.5 border"
            style={{
              backgroundColor: 'var(--bg-muted)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            <button
              type="button"
              onClick={() => onModeChange('daily')}
              className="rounded-md px-3 py-1 text-xs font-semibold transition cursor-pointer"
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
              onClick={() => onModeChange('practice')}
              className="rounded-md px-3 py-1 text-xs font-semibold transition cursor-pointer"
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
                className="rounded-lg border px-2.5 py-1 text-xs font-semibold outline-none cursor-pointer"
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
                className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold text-white transition hover:opacity-90 cursor-pointer"
                style={{ backgroundColor: 'var(--accent-primary)' }}
              >
                <RefreshCw className="h-3.5 w-3.5" />
                {t.newBtn}
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
