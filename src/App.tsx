import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { COUNTRIES, COUNTRY_BY_CCA2 } from './data/polity';
import { UI_TEXT } from './i18n/translations';
import {
  getDailyCountry,
  getLocalDateKey,
  getPracticeCountry,
  hashString,
} from './lib/daily';
import {
  bearingToDirection,
  calculateBearing,
  calculateDistanceKm,
  calculateProximity,
} from './lib/geo';
import {
  loadDailySession,
  loadSettings,
  loadStats,
  recordCategoryOutcome,
  recordMainGameResult,
  saveDailySession,
  saveSettings,
  saveStats,
} from './lib/storage';
import type {
  BlocId,
  CountryRecord,
  ElectoralSystem,
  FormOfState,
  GameMode,
  GameSession,
  LegislatureType,
  PartySystem,
  RegimeType,
  RegionFilter,
  SystemOfGovernment,
  TerritorialStructure,
  UserSettings,
  UserStats,
} from './types/polity';
import { Header } from './components/Header';
import { SilhouetteStage } from './components/SilhouetteStage';
import { CountryAutocomplete } from './components/CountryAutocomplete';
import { GuessBoard } from './components/GuessBoard';
import { BonusSuite } from './components/BonusSuite';

const HelpModal = lazy(() =>
  import('./components/Modals').then((m) => ({ default: m.HelpModal })),
);
const GlossaryModal = lazy(() =>
  import('./components/Modals').then((m) => ({ default: m.GlossaryModal })),
);
const StatsModal = lazy(() =>
  import('./components/Modals').then((m) => ({ default: m.StatsModal })),
);
const SettingsModal = lazy(() =>
  import('./components/Modals').then((m) => ({ default: m.SettingsModal })),
);

function createDailySession(rotate: boolean): GameSession {
  const dateKey = getLocalDateKey();
  const saved = loadDailySession(dateKey);
  if (saved && COUNTRY_BY_CCA2.has(saved.targetCca2)) {
    return saved;
  }
  const { country, puzzleNumber } = getDailyCountry(COUNTRIES, dateKey);
  const rotationDeg = rotate ? ((hashString(dateKey) % 11) + 1) * 30 : 0;
  return {
    mode: 'daily',
    dateKey,
    puzzleNumber,
    targetCca2: country.cca2,
    rotationDeg,
    guesses: [],
    status: 'playing',
    bonus: {},
  };
}

function createPracticeSession(
  region: RegionFilter,
  recentCca2s: string[],
  rotate: boolean,
): GameSession {
  const country = getPracticeCountry(COUNTRIES, region, recentCca2s);
  const rotationDeg = rotate ? (Math.floor(Math.random() * 11) + 1) * 30 : 0;
  return {
    mode: 'practice',
    targetCca2: country.cca2,
    rotationDeg,
    guesses: [],
    status: 'playing',
    bonus: {},
  };
}

export default function App() {
  const [settings, setSettings] = useState<UserSettings>(() => loadSettings());
  const [stats, setStats] = useState<UserStats>(() => loadStats());
  const [regionFilter, setRegionFilter] = useState<RegionFilter>('All');
  const [recentPractice, setRecentPractice] = useState<string[]>([]);
  const [session, setSession] = useState<GameSession>(() =>
    createDailySession(loadSettings().rotateSilhouette),
  );
  const [activeModal, setActiveModal] = useState<
    null | 'help' | 'glossary' | 'stats' | 'settings'
  >(null);

  const lang = settings.lang;
  const t = UI_TEXT[lang];

  const targetCountry = useMemo(
    () => COUNTRY_BY_CCA2.get(session.targetCca2) ?? COUNTRIES[0],
    [session.targetCca2],
  );

  useEffect(() => {
    const root = document.documentElement;
    if (settings.theme === 'dark') root.classList.add('dark');
    else root.classList.remove('dark');
    root.lang = settings.lang;
    saveSettings(settings);
  }, [settings]);

  useEffect(() => {
    if (session.mode === 'daily') {
      saveDailySession(session);
    }
  }, [session]);

  const updateStats = (updater: (prev: UserStats) => UserStats) => {
    setStats((prev) => {
      const next = updater(prev);
      saveStats(next);
      return next;
    });
  };

  const handleModeChange = (mode: GameMode) => {
    if (mode === session.mode) return;
    if (mode === 'daily') {
      setSession(createDailySession(settings.rotateSilhouette));
    } else {
      const nextPractice = createPracticeSession(
        regionFilter,
        recentPractice,
        settings.rotateSilhouette,
      );
      setRecentPractice((prev) => [...prev.slice(-30), nextPractice.targetCca2]);
      setSession(nextPractice);
    }
  };

  const handleNewPractice = (overrideRegion?: RegionFilter) => {
    const reg = overrideRegion ?? regionFilter;
    const nextPractice = createPracticeSession(
      reg,
      recentPractice,
      settings.rotateSilhouette,
    );
    setRecentPractice((prev) => [...prev.slice(-30), nextPractice.targetCca2]);
    setSession(nextPractice);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRegionChange = (nextRegion: RegionFilter) => {
    setRegionFilter(nextRegion);
    handleNewPractice(nextRegion);
  };

  const handleGuess = (guessed: CountryRecord) => {
    if (session.status !== 'playing') return;
    if (session.guesses.some((g) => g.cca2 === guessed.cca2)) return;

    const isCorrect = guessed.cca2 === targetCountry.cca2;
    const distanceKm = isCorrect
      ? 0
      : calculateDistanceKm(guessed.latlng, targetCountry.latlng);
    const bearing = isCorrect
      ? 0
      : calculateBearing(guessed.latlng, targetCountry.latlng);
    const direction = bearingToDirection(bearing);
    const proximity = calculateProximity(distanceKm);

    const nextGuesses = [
      ...session.guesses,
      { cca2: guessed.cca2, distanceKm, bearing, direction, proximity, isCorrect },
    ];

    const nextStatus: GameSession['status'] = isCorrect
      ? 'won'
      : nextGuesses.length >= 6
        ? 'lost'
        : 'playing';

    setSession((prev) => ({
      ...prev,
      guesses: nextGuesses,
      status: nextStatus,
    }));

    if (isCorrect && typeof window !== 'undefined' && window.scrollY > 0) {
      const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
    }

    if (nextStatus !== 'playing') {
      updateStats((prev) =>
        recordMainGameResult(
          prev,
          nextStatus === 'won',
          nextGuesses.length,
          session.mode === 'daily' ? session.dateKey : undefined,
        ),
      );
    }
  };

  const handleGiveUpPractice = () => {
    if (session.mode !== 'practice' || session.status !== 'playing') return;
    setSession((prev) => ({ ...prev, status: 'lost' }));
  };

  /* -------------------- Bonus Section Handlers -------------------- */

  const handleAnswerForm = (selected: FormOfState) => {
    if (session.bonus.form) return;
    const correct = selected === targetCountry.formOfState;
    setSession((prev) => ({
      ...prev,
      bonus: { ...prev.bonus, form: { selected, correct } },
    }));
    updateStats((prev) => recordCategoryOutcome(prev, 'form', correct));
  };

  const handleAnswerSystem = (selected: SystemOfGovernment) => {
    if (session.bonus.system) return;
    const correct = selected === targetCountry.systemOfGovernment;
    setSession((prev) => ({
      ...prev,
      bonus: { ...prev.bonus, system: { selected, correct } },
    }));
    updateStats((prev) => recordCategoryOutcome(prev, 'system', correct));
  };

  const handleAnswerRegime = (selected: RegimeType) => {
    if (session.bonus.regime) return;
    const correct = selected === targetCountry.regimeType;
    setSession((prev) => ({
      ...prev,
      bonus: { ...prev.bonus, regime: { selected, correct } },
    }));
    updateStats((prev) => recordCategoryOutcome(prev, 'regime', correct));
  };

  const handleSubmitArchitecture = (
    territorial: TerritorialStructure,
    legislature: LegislatureType,
  ) => {
    if (session.bonus.architecture) return;
    const territorialCorrect = territorial === targetCountry.territorialStructure;
    const legislatureCorrect = legislature === targetCountry.legislature;
    setSession((prev) => ({
      ...prev,
      bonus: {
        ...prev.bonus,
        architecture: {
          territorial,
          legislature,
          territorialCorrect,
          legislatureCorrect,
        },
      },
    }));
    updateStats((prev) =>
      recordCategoryOutcome(prev, 'architecture', territorialCorrect && legislatureCorrect),
    );
  };

  const handleSubmitElectoral = (
    electoralSystem: ElectoralSystem,
    partySystem: PartySystem,
  ) => {
    if (session.bonus.electoral) return;
    const electoralCorrect = electoralSystem === targetCountry.electoralSystem;
    const partyCorrect = partySystem === targetCountry.partySystem;
    setSession((prev) => ({
      ...prev,
      bonus: {
        ...prev.bonus,
        electoral: {
          electoralSystem,
          partySystem,
          electoralCorrect,
          partyCorrect,
        },
      },
    }));
    updateStats((prev) =>
      recordCategoryOutcome(prev, 'electoral', electoralCorrect && partyCorrect),
    );
  };

  const handleSubmitBlocs = (selected: BlocId[]) => {
    if (session.bonus.blocs) return;
    const actualSet = new Set(targetCountry.blocs);
    const hits = selected.filter((b) => actualSet.has(b)).length;
    const falsePositives = selected.filter((b) => !actualSet.has(b)).length;
    const exactMatch =
      hits === targetCountry.blocs.length && falsePositives === 0;

    setSession((prev) => ({
      ...prev,
      bonus: {
        ...prev.bonus,
        blocs: {
          selected,
          exactMatch,
          hits,
          totalExpected: targetCountry.blocs.length,
          falsePositives,
        },
      },
    }));
    updateStats((prev) => recordCategoryOutcome(prev, 'blocs', exactMatch));
  };

  const seedKey =
    session.mode === 'daily'
      ? `daily-${session.dateKey}`
      : `practice-${session.targetCca2}`;

  const puzzleNumber =
    session.mode === 'daily'
      ? session.puzzleNumber
      : getDailyCountry(COUNTRIES, getLocalDateKey()).puzzleNumber;

  return (
    <div className="min-h-screen flex flex-col">
      <Header
        mode={session.mode}
        puzzleNumber={puzzleNumber}
        regionFilter={regionFilter}
        theme={settings.theme}
        lang={lang}
        onModeChange={handleModeChange}
        onRegionChange={handleRegionChange}
        onNewPractice={() => handleNewPractice()}
        onToggleTheme={() =>
          setSettings((prev) => ({
            ...prev,
            theme: prev.theme === 'dark' ? 'light' : 'dark',
          }))
        }
        onChangeLang={(nextLang) =>
          setSettings((prev) => ({ ...prev, lang: nextLang }))
        }
        onOpenModal={(m) => setActiveModal(m)}
      />

      <main className="mx-auto w-full max-w-2xl flex-1 space-y-5 px-4 py-6">
        <SilhouetteStage
          country={targetCountry}
          lang={lang}
          rotationDeg={session.rotationDeg}
          status={session.status}
          guessCount={session.guesses.length}
          isPractice={session.mode === 'practice'}
          onGiveUpPractice={handleGiveUpPractice}
        />

        {session.status === 'playing' && (
          <CountryAutocomplete
            countries={COUNTRIES}
            excludedCca2s={session.guesses.map((g) => g.cca2)}
            lang={lang}
            onSelect={handleGuess}
          />
        )}

        <GuessBoard guesses={session.guesses} unit={settings.unit} lang={lang} />

        {/* Phase 2 & Finale Dossier (revealed inside BonusSuite after Blocs) */}
        {session.status !== 'playing' && (
          <BonusSuite
            key={seedKey}
            country={targetCountry}
            session={session}
            lang={lang}
            seedKey={seedKey}
            bonus={session.bonus}
            onAnswerForm={handleAnswerForm}
            onAnswerSystem={handleAnswerSystem}
            onAnswerRegime={handleAnswerRegime}
            onSubmitArchitecture={handleSubmitArchitecture}
            onSubmitElectoral={handleSubmitElectoral}
            onSubmitBlocs={handleSubmitBlocs}
            onPlayPractice={() => {
              if (session.mode === 'daily') {
                handleModeChange('practice');
              } else {
                handleNewPractice();
              }
            }}
          />
        )}
      </main>

      <footer
        className="mt-8 border-t py-5"
        style={{
          borderColor: 'var(--border-subtle)',
          color: 'var(--text-muted)',
        }}
      >
        <div className="mx-auto max-w-2xl px-4 text-center rh-text-sm">
          {t.footer}
        </div>
      </footer>

      <Suspense fallback={null}>
        {activeModal === 'help' && (
          <HelpModal lang={lang} onClose={() => setActiveModal(null)} />
        )}
        {activeModal === 'glossary' && (
          <GlossaryModal lang={lang} onClose={() => setActiveModal(null)} />
        )}
        {activeModal === 'stats' && (
          <StatsModal stats={stats} lang={lang} onClose={() => setActiveModal(null)} />
        )}
        {activeModal === 'settings' && (
          <SettingsModal
            settings={settings}
            onChange={setSettings}
            onClose={() => setActiveModal(null)}
          />
        )}
      </Suspense>
    </div>
  );
}
