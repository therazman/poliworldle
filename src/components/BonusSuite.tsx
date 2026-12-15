import { useEffect, useRef, useState } from 'react';
import {
  Award,
  Building2,
  Check,
  ChevronLeft,
  ChevronRight,
  Crown,
  Globe2,
  Landmark,
  Scale,
  Vote,
  X,
} from 'lucide-react';
import { UI_TEXT } from '../i18n/translations';
import type {
  BlocId,
  BonusProgress,
  BonusTabId,
  CountryRecord,
  ElectoralSystem,
  FormOfState,
  GameSession,
  Language,
  LegislatureType,
  PartySystem,
  RegimeType,
  SystemOfGovernment,
  TerritorialStructure,
} from '../types/polity';
import { FormOfStateRound } from './bonus/FormOfStateRound';
import { SystemOfGovRound } from './bonus/SystemOfGovRound';
import { RegimeTypeRound } from './bonus/RegimeTypeRound';
import { ArchitectureRound } from './bonus/ArchitectureRound';
import { ElectoralPartyRound } from './bonus/ElectoralPartyRound';
import { BlocsRound } from './bonus/BlocsRound';
import { CountryDossier } from './CountryDossier';

interface BonusSuiteProps {
  country: CountryRecord;
  session: GameSession;
  lang: Language;
  seedKey: string;
  bonus: BonusProgress;
  onAnswerForm: (selected: FormOfState) => void;
  onAnswerSystem: (selected: SystemOfGovernment) => void;
  onAnswerRegime: (selected: RegimeType) => void;
  onSubmitArchitecture: (territorial: TerritorialStructure, legislature: LegislatureType) => void;
  onSubmitElectoral: (electoral: ElectoralSystem, party: PartySystem) => void;
  onSubmitBlocs: (selected: BlocId[]) => void;
  onPlayPractice: () => void;
}

type StepId = BonusTabId | 'dossier';

function getTabStatus(
  id: BonusTabId,
  bonus: BonusProgress,
): 'pending' | 'correct' | 'partial' | 'wrong' {
  switch (id) {
    case 'form':
      if (!bonus.form) return 'pending';
      return bonus.form.correct ? 'correct' : 'wrong';
    case 'system':
      if (!bonus.system) return 'pending';
      return bonus.system.correct ? 'correct' : 'wrong';
    case 'regime':
      if (!bonus.regime) return 'pending';
      return bonus.regime.correct ? 'correct' : 'wrong';
    case 'architecture':
      if (!bonus.architecture) return 'pending';
      if (bonus.architecture.territorialCorrect && bonus.architecture.legislatureCorrect)
        return 'correct';
      if (bonus.architecture.territorialCorrect || bonus.architecture.legislatureCorrect)
        return 'partial';
      return 'wrong';
    case 'electoral':
      if (!bonus.electoral) return 'pending';
      if (bonus.electoral.electoralCorrect && bonus.electoral.partyCorrect) return 'correct';
      if (bonus.electoral.electoralCorrect || bonus.electoral.partyCorrect) return 'partial';
      return 'wrong';
    case 'blocs':
      if (!bonus.blocs) return 'pending';
      if (bonus.blocs.exactMatch) return 'correct';
      return bonus.blocs.hits > 0 ? 'partial' : 'wrong';
  }
}

function computePoliSciScore(bonus: BonusProgress): number {
  let score = 0;
  if (bonus.form?.correct) score += 1;
  if (bonus.system?.correct) score += 1;
  if (bonus.regime?.correct) score += 1;
  if (bonus.architecture?.territorialCorrect && bonus.architecture?.legislatureCorrect)
    score += 1;
  if (bonus.electoral?.electoralCorrect && bonus.electoral?.partyCorrect) score += 1;
  if (bonus.blocs?.exactMatch) score += 1;
  return score;
}

export function BonusSuite({
  country,
  session,
  lang,
  seedKey,
  bonus,
  onAnswerForm,
  onAnswerSystem,
  onAnswerRegime,
  onSubmitArchitecture,
  onSubmitElectoral,
  onSubmitBlocs,
  onPlayPractice,
}: BonusSuiteProps) {
  const t = UI_TEXT[lang];
  const dossierUnlocked = Boolean(bonus.blocs);

  const tabs: { id: StepId; label: string; icon: typeof Crown }[] = [
    { id: 'form', label: t.tabForm, icon: Crown },
    { id: 'system', label: t.tabSystem, icon: Landmark },
    { id: 'regime', label: t.tabRegime, icon: Scale },
    { id: 'architecture', label: t.tabStructure, icon: Building2 },
    { id: 'electoral', label: t.tabElectoral, icon: Vote },
    { id: 'blocs', label: t.tabBlocs, icon: Globe2 },
    ...(dossierUnlocked
      ? [{ id: 'dossier' as const, label: t.tabDossier, icon: Award }]
      : []),
  ];

  const [activeIndex, setActiveIndex] = useState(0);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const clampedIndex = Math.min(activeIndex, tabs.length - 1);
  const activeTab = tabs[clampedIndex].id;

  const canGoPrev = clampedIndex > 0;
  const canGoNext = clampedIndex < tabs.length - 1;

  const goPrev = () => setActiveIndex((i) => Math.max(0, i - 1));
  const goNext = () => setActiveIndex((i) => Math.min(tabs.length - 1, i + 1));

  const focusTab = (nextIdx: number) => {
    setActiveIndex(nextIdx);
    tabRefs.current[nextIdx]?.focus();
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (target?.getAttribute('role') === 'tab') return;
      if (e.key === 'ArrowLeft') setActiveIndex((i) => Math.max(0, i - 1));
      else if (e.key === 'ArrowRight')
        setActiveIndex((i) => Math.min(tabs.length - 1, i + 1));
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [tabs.length]);

  const poliSciScore = computePoliSciScore(bonus);

  return (
    <section
      className="animate-reveal rounded-2xl border shadow-sm"
      style={{
        backgroundColor: 'var(--bg-surface)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      {/* Worldle-style Arrow Navigation + Compact Section Pills */}
      <div
        className="rounded-t-2xl border-b px-2.5 py-2.5"
        style={{
          backgroundColor: 'var(--bg-muted)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <div className="flex items-center justify-between gap-1.5">
          <button
            type="button"
            onClick={goPrev}
            disabled={!canGoPrev}
            aria-label={t.prevSection}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border transition hover:opacity-85 disabled:cursor-not-allowed disabled:opacity-30 cursor-pointer"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-primary)',
            }}
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </button>

          <div
            className="flex flex-1 flex-wrap items-center justify-center gap-1"
            role="tablist"
            aria-label="Political Science Sections"
          >
            {tabs.map((tab, idx) => {
              const Icon = tab.icon;
              const isActive = idx === clampedIndex;
              const isDossier = tab.id === 'dossier';
              const status = isDossier ? 'pending' : getTabStatus(tab.id as BonusTabId, bonus);

              return (
                <button
                  key={tab.id}
                  ref={(el) => {
                    tabRefs.current[idx] = el;
                  }}
                  id={`bonus-tab-${tab.id}`}
                  role="tab"
                  aria-selected={isActive}
                  aria-controls={`bonus-panel-${tab.id}`}
                  aria-label={tab.label}
                  tabIndex={isActive ? 0 : -1}
                  title={tab.label}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  onKeyDown={(e) => {
                    if (e.key === 'ArrowLeft') {
                      e.preventDefault();
                      focusTab((idx - 1 + tabs.length) % tabs.length);
                    } else if (e.key === 'ArrowRight') {
                      e.preventDefault();
                      focusTab((idx + 1) % tabs.length);
                    } else if (e.key === 'Home') {
                      e.preventDefault();
                      focusTab(0);
                    } else if (e.key === 'End') {
                      e.preventDefault();
                      focusTab(tabs.length - 1);
                    }
                  }}
                  className="inline-flex items-center gap-1 rounded-lg border px-2 py-1.5 text-xs font-bold transition cursor-pointer"
                  style={{
                    backgroundColor: isActive
                      ? isDossier
                        ? 'var(--tile-green)'
                        : 'var(--accent-primary)'
                      : 'var(--bg-surface)',
                    borderColor: isActive
                      ? isDossier
                        ? 'var(--tile-green)'
                        : 'var(--accent-primary)'
                      : 'var(--border-subtle)',
                    color: isActive ? 'var(--on-accent)' : 'var(--text-primary)',
                  }}
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  <span className="sr-only sm:not-sr-only">{tab.label}</span>
                  {status === 'correct' && (
                    <Check
                      className="h-3.5 w-3.5"
                      style={{ color: isActive ? 'var(--on-accent)' : 'var(--success)' }}
                      aria-hidden="true"
                    />
                  )}
                  {status === 'partial' && (
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: 'var(--tile-yellow)' }}
                      aria-hidden="true"
                    />
                  )}
                  {status === 'wrong' && (
                    <X
                      className="h-3.5 w-3.5"
                      style={{ color: isActive ? 'var(--on-accent)' : 'var(--danger)' }}
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={goNext}
            disabled={!canGoNext}
            aria-label={t.nextSection}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border transition hover:opacity-85 disabled:cursor-not-allowed disabled:opacity-30 cursor-pointer"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-primary)',
            }}
          >
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Active Section / Finale Dossier Body */}
      <div
        id={`bonus-panel-${activeTab}`}
        role="tabpanel"
        aria-labelledby={`bonus-tab-${activeTab}`}
        tabIndex={0}
        className="p-4 sm:p-5 outline-none"
      >
        {activeTab === 'form' && (
          <FormOfStateRound
            country={country}
            lang={lang}
            answer={bonus.form}
            onAnswer={onAnswerForm}
            onNext={() => setActiveIndex(1)}
          />
        )}
        {activeTab === 'system' && (
          <SystemOfGovRound
            country={country}
            lang={lang}
            answer={bonus.system}
            onAnswer={onAnswerSystem}
            onNext={() => setActiveIndex(2)}
          />
        )}
        {activeTab === 'regime' && (
          <RegimeTypeRound
            country={country}
            lang={lang}
            answer={bonus.regime}
            onAnswer={onAnswerRegime}
            onNext={() => setActiveIndex(3)}
          />
        )}
        {activeTab === 'architecture' && (
          <ArchitectureRound
            country={country}
            lang={lang}
            answer={bonus.architecture}
            onSubmit={onSubmitArchitecture}
            onNext={() => setActiveIndex(4)}
          />
        )}
        {activeTab === 'electoral' && (
          <ElectoralPartyRound
            country={country}
            lang={lang}
            answer={bonus.electoral}
            onSubmit={onSubmitElectoral}
            onNext={() => setActiveIndex(5)}
          />
        )}
        {activeTab === 'blocs' && (
          <BlocsRound
            country={country}
            lang={lang}
            seedKey={seedKey}
            answer={bonus.blocs}
            onSubmit={onSubmitBlocs}
            onViewDossier={() => setActiveIndex(6)}
          />
        )}
        {activeTab === 'dossier' && (
          <CountryDossier
            country={country}
            session={session}
            lang={lang}
            poliSciScore={poliSciScore}
            onReviewRounds={() => setActiveIndex(0)}
            onPlayPractice={onPlayPractice}
          />
        )}
      </div>
    </section>
  );
}
