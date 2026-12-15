import { useMemo, useRef, useState } from 'react';
import { Search, Send } from 'lucide-react';
import {
  getCountryDisplayName,
  getCountrySearchAliases,
  localizeRegion,
  UI_TEXT,
} from '../i18n/translations';
import type { CountryRecord, Language } from '../types/polity';
import { CountryFlag } from './CountryFlag';

interface CountryAutocompleteProps {
  countries: readonly CountryRecord[];
  excludedCca2s: readonly string[];
  lang: Language;
  disabled?: boolean;
  onSelect: (country: CountryRecord) => void;
}

function normalize(str: string): string {
  return str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export function CountryAutocomplete({
  countries,
  excludedCca2s,
  lang,
  disabled = false,
  onSelect,
}: CountryAutocompleteProps) {
  const t = UI_TEXT[lang];
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const excludedSet = useMemo(() => new Set(excludedCca2s), [excludedCca2s]);

  const suggestions = useMemo(() => {
    const q = normalize(query);
    if (!q) return [];

    const scored: { country: CountryRecord; score: number; displayName: string }[] = [];
    for (const c of countries) {
      if (excludedSet.has(c.cca2)) continue;
      const displayName = getCountryDisplayName(c, lang);
      const dispNorm = normalize(displayName);
      const aliasesNorm = getCountrySearchAliases(c).map(normalize);

      let score = 0;
      if (dispNorm === q) score = 100;
      else if (dispNorm.startsWith(q)) score = 85;
      else if (aliasesNorm.some((a) => a === q)) score = 78;
      else if (aliasesNorm.some((a) => a.startsWith(q))) score = 62;
      else if (dispNorm.includes(q)) score = 50;
      else if (aliasesNorm.some((a) => a.includes(q))) score = 30;

      if (score > 0) scored.push({ country: c, score, displayName });
    }

    return scored
      .sort((a, b) => b.score - a.score || a.displayName.localeCompare(b.displayName))
      .slice(0, 8);
  }, [query, countries, excludedSet, lang]);

  const handleChoose = (country: CountryRecord) => {
    onSelect(country);
    setQuery('');
    setOpen(false);
    setActiveIndex(0);
    inputRef.current?.focus();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (disabled || suggestions.length === 0) return;
    const chosen = suggestions[Math.min(activeIndex, suggestions.length - 1)];
    if (chosen) handleChoose(chosen.country);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!open || suggestions.length === 0) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % suggestions.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (prev - 1 + suggestions.length) % suggestions.length);
    } else if (e.key === 'Escape') {
      setOpen(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="relative">
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2"
            style={{ color: 'var(--text-muted)' }}
          />
          <input
            ref={inputRef}
            type="text"
            value={query}
            disabled={disabled}
            onFocus={() => setOpen(true)}
            onBlur={() => setTimeout(() => setOpen(false), 150)}
            onChange={(e) => {
              setQuery(e.target.value);
              setOpen(true);
              setActiveIndex(0);
            }}
            onKeyDown={handleKeyDown}
            placeholder={t.guessPlaceholder}
            autoComplete="off"
            className="w-full rounded-xl border py-3 pr-4 pl-10 text-sm font-medium outline-none transition focus:ring-2"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-strong)',
              color: 'var(--text-primary)',
            }}
          />
        </div>
        <button
          type="submit"
          disabled={disabled || suggestions.length === 0}
          className="inline-flex items-center gap-1.5 rounded-xl px-5 py-3 text-sm font-bold shadow-xs transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
          style={{
            backgroundColor: 'var(--accent-primary)',
            color: 'var(--on-accent)',
          }}
        >
          <Send className="h-4 w-4" aria-hidden="true" />
          {t.guessBtn}
        </button>
      </div>

      {open && suggestions.length > 0 && (
        <ul
          role="listbox"
          className="absolute right-0 left-0 z-40 mt-1.5 max-h-64 overflow-y-auto rounded-xl border p-1 shadow-lg"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          {suggestions.map(({ country: c, displayName }, idx) => {
            const isActive = idx === activeIndex;
            return (
              <li key={c.cca2} role="option" aria-selected={isActive}>
                <button
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    handleChoose(c);
                  }}
                  onMouseEnter={() => setActiveIndex(idx)}
                  className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition cursor-pointer"
                  style={{
                    backgroundColor: isActive ? 'var(--bg-muted)' : 'transparent',
                    color: 'var(--text-primary)',
                  }}
                >
                  <span className="flex items-center gap-2.5 font-semibold">
                    <CountryFlag cca2={c.cca2} className="h-4 shrink-0" />
                    {displayName}
                  </span>
                  <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                    {localizeRegion(c.region, lang)}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </form>
  );
}
