import type {
  BlocId,
  CountryRecord,
  ElectoralSystem,
  FormOfState,
  Language,
  LegislatureType,
  PartySystem,
  RegimeType,
  RegionFilter,
  SystemOfGovernment,
  TerritorialStructure,
} from '../types/polity';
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

/* -------------------------------------------------------------------------- */
/* Country Name Localization (Intl.DisplayNames + Clean Romanian Overrides)   */
/* -------------------------------------------------------------------------- */

const roDisplayNames =
  typeof Intl !== 'undefined' && 'DisplayNames' in Intl
    ? new Intl.DisplayNames(['ro'], { type: 'region' })
    : null;

const RO_COUNTRY_OVERRIDES: Record<string, string> = {
  US: 'Statele Unite ale Americii',
  GB: 'Regatul Unit',
  CZ: 'Cehia',
  TR: 'Turcia',
  VA: 'Vatican',
  PS: 'Palestina',
  CD: 'Republica Democrată Congo',
  CG: 'Republica Congo',
  CI: 'Coasta de Fildeș',
  CV: 'Capul Verde',
  MK: 'Macedonia de Nord',
  SZ: 'Eswatini',
  TL: 'Timorul de Est',
  KP: 'Coreea de Nord',
  KR: 'Coreea de Sud',
  MM: 'Myanmar',
  BA: 'Bosnia și Herțegovina',
  AE: 'Emiratele Arabe Unite',
  CF: 'Republica Centrafricană',
  DO: 'Republica Dominicană',
  ST: 'São Tomé și Príncipe',
  TT: 'Trinidad și Tobago',
  AG: 'Antigua și Barbuda',
  KN: 'Saint Kitts și Nevis',
  VC: 'Saint Vincent și Grenadine',
  FM: 'Micronezia',
  MH: 'Insulele Marshall',
  SB: 'Insulele Solomon',
  PG: 'Papua Noua Guinee',
  NZ: 'Noua Zeelandă',
  ZA: 'Africa de Sud',
  SS: 'Sudanul de Sud',
  GQ: 'Guineea Ecuatorială',
  GW: 'Guineea-Bissau',
  SA: 'Arabia Saudită',
  LK: 'Sri Lanka',
  BN: 'Brunei',
  LA: 'Laos',
  VN: 'Vietnam',
  SY: 'Siria',
  IR: 'Iran',
  MD: 'Moldova',
  RU: 'Rusia',
  BO: 'Bolivia',
  VE: 'Venezuela',
  TZ: 'Tanzania',
};

const RO_EXTRA_ALIASES: Record<string, string[]> = {
  US: ['SUA', 'America', 'Statele Unite'],
  GB: ['Marea Britanie', 'Anglia', 'UK'],
  NL: ['Olanda', 'Țările de Jos'],
  CH: ['Elveția'],
  DE: ['Germania'],
  FR: ['Franța'],
  ES: ['Spania'],
  IT: ['Italia'],
  GR: ['Grecia'],
  HU: ['Ungaria'],
  AT: ['Austria'],
  SE: ['Suedia'],
  NO: ['Norvegia'],
  FI: ['Finlanda'],
  DK: ['Danemarca'],
  BE: ['Belgia'],
  PL: ['Polonia'],
  UA: ['Ucraina'],
  EG: ['Egipt'],
  JP: ['Japonia'],
  CN: ['China'],
  KR: ['Coreea de Sud'],
  KP: ['Coreea de Nord'],
  RO: ['România'],
  MD: ['Republica Moldova'],
  AE: ['EAU', 'Emirate'],
  VA: ['Sfântul Scaun'],
  CI: ['Côte d’Ivoire'],
};

const roNameCache = new Map<string, string>();

export function getCountryDisplayName(country: CountryRecord, lang: Language): string {
  if (lang === 'en') return country.name;
  const cached = roNameCache.get(country.cca2);
  if (cached) return cached;

  const name =
    RO_COUNTRY_OVERRIDES[country.cca2] ||
    roDisplayNames?.of(country.cca2) ||
    country.name;
  roNameCache.set(country.cca2, name);
  return name;
}

export function getCountrySearchAliases(country: CountryRecord): string[] {
  const roName = getCountryDisplayName(country, 'ro');
  return [
    country.name,
    roName,
    country.officialName,
    ...country.altSpellings,
    ...(RO_EXTRA_ALIASES[country.cca2] || []),
  ];
}

export const REGION_LABELS: Record<Language, Record<RegionFilter, string>> = {
  en: {
    All: 'All Regions (195)',
    Europe: 'Europe',
    Americas: 'Americas',
    Asia: 'Asia',
    Africa: 'Africa',
    Oceania: 'Oceania',
  },
  ro: {
    All: 'Toate regiunile (195)',
    Europe: 'Europa',
    Americas: 'Americile',
    Asia: 'Asia',
    Africa: 'Africa',
    Oceania: 'Oceania',
  },
};

export const SUBREGION_RO: Record<string, string> = {
  'Western Europe': 'Europa de Vest',
  'Northern Europe': 'Europa de Nord',
  'Southern Europe': 'Europa de Sud',
  'Central Europe': 'Europa Centrală',
  'Eastern Europe': 'Europa de Est',
  'Southeast Europe': 'Europa de Sud-Est',
  'North America': 'America de Nord',
  'Central America': 'America Centrală',
  'South America': 'America de Sud',
  Caribbean: 'Caraibe',
  'Western Asia': 'Asia de Vest',
  'Central Asia': 'Asia Centrală',
  'Southern Asia': 'Asia de Sud',
  'Eastern Asia': 'Asia de Est',
  'South-Eastern Asia': 'Asia de Sud-Est',
  'Northern Africa': 'Africa de Nord',
  'Western Africa': 'Africa de Vest',
  'Middle Africa': 'Africa Centrală',
  'Eastern Africa': 'Africa de Est',
  'Southern Africa': 'Africa de Sud',
  'Australia and New Zealand': 'Australia și Noua Zeelandă',
  Melanesia: 'Melanezia',
  Micronesia: 'Micronezia',
  Polynesia: 'Polinezia',
};

export function localizeSubregion(subregion: string, lang: Language): string {
  if (lang === 'en') return subregion;
  return SUBREGION_RO[subregion] ?? subregion;
}

export function localizeRegion(region: string, lang: Language): string {
  if (lang === 'en') return region;
  return REGION_LABELS.ro[region as RegionFilter] ?? region;
}

/* -------------------------------------------------------------------------- */
/* Romanian Taxonomy Translations (Spoiler-Free Definitions)                  */
/* -------------------------------------------------------------------------- */

interface LocalizedOption {
  label: string;
  shortLabel: string;
  description: string;
}

export const FORM_RO: Record<FormOfState, LocalizedOption> = {
  republic: {
    label: 'Republică',
    shortLabel: 'Republică',
    description: 'Șeful statului nu este ereditar (președinte ales, consiliu colectiv sau desemnat de parlament).',
  },
  constitutional_monarchy: {
    label: 'Monarhie constituțională',
    shortLabel: 'Monarhie const.',
    description: 'Monarhul ereditar sau electiv are un rol predominant ceremonial și simbolic în cadrul constituției.',
  },
  semi_constitutional_monarchy: {
    label: 'Monarhie semi-constituțională',
    shortLabel: 'Monarhie semi-const.',
    description: 'Monarhul împarte guvernarea cu un parlament ales, păstrând atribuții executive sau de veto substanțiale.',
  },
  absolute_monarchy: {
    label: 'Monarhie absolută',
    shortLabel: 'Monarhie absolută',
    description: 'Monarhul exercită autoritatea executivă și legislativă supremă, fără limitări parlamentare obligatorii.',
  },
  theocratic_republic: {
    label: 'Republică / Emirat teocratic',
    shortLabel: 'Stat teocratic',
    description: 'Suveranitatea și instituțiile supreme ale statului sunt subordonate oficial autorității clericale sau religioase.',
  },
  ecclesiastical_monarchy: {
    label: 'Monarhie ecleziastică',
    shortLabel: 'Monarhie eclez.',
    description: 'Monarhie religioasă suverană electivă în care un lider spiritual exercită autoritatea supremă a statului.',
  },
};

export const REGIME_RO: Record<RegimeType, LocalizedOption> = {
  full_democracy: {
    label: 'Democrație deplină',
    shortLabel: 'Democrație deplină',
    description: 'Alegeri libere și corecte, separație solidă a puterilor, justiție independentă și libertăți civile protejate.',
  },
  flawed_democracy: {
    label: 'Democrație deficitară',
    shortLabel: 'Democrație deficitară',
    description: 'Alegeri competitive și în general libere, dar cu slăbiciuni instituționale, polarizare sau limitări parțiale ale echilibrului puterilor.',
  },
  hybrid: {
    label: 'Regim hibrid',
    shortLabel: 'Regim hibrid',
    description: 'Competiție electorală reală, dar afectată de nereguli semnificative, stat de drept fragil sau avantaj sistemic al executivului.',
  },
  authoritarian: {
    label: 'Regim autoritar',
    shortLabel: 'Autoritar',
    description: 'Pluralism politic absent sau sever restrâns; alegerile (dacă există) nu sunt libere și corecte, iar libertățile civile sunt reprimate.',
  },
  totalitarian: {
    label: 'Regim totalitar',
    shortLabel: 'Totalitar',
    description: 'Extrema Linz–Stepan: ideologie oficială totalizatoare, supraveghere omniprezentă, absența societății civile autonome și monopol absolut al statului.',
  },
};

export const SYSTEM_RO: Record<SystemOfGovernment, LocalizedOption> = {
  presidential: {
    label: 'Prezidențial',
    shortLabel: 'Prezidențial',
    description: 'Președintele ales direct este simultan șef de stat și șef de guvern, cu mandat fix separat de legislativ.',
  },
  semi_presidential: {
    label: 'Semi-prezidențial',
    shortLabel: 'Semi-prezidențial',
    description: 'Executiv bicefal: un președinte ales direct coexistă cu un prim-ministru și un cabinet responsabile politic în fața parlamentului.',
  },
  parliamentary: {
    label: 'Parlamentar',
    shortLabel: 'Parlamentar',
    description: 'Cabinetul executiv (prim-ministrul) își derivă legitimitatea din legislativ și depinde permanent de încrederea acestuia.',
  },
  assembly_independent: {
    label: 'Executiv ales de parlament / Directorial',
    shortLabel: 'Directorial / Asambl.',
    description: 'Executivul (președinte sau consiliu colectiv) este ales de parlament și îmbină rolurile de șef de stat și de guvern.',
  },
  one_party: {
    label: 'Stat cu partid unic',
    shortLabel: 'Partid unic',
    description: 'Un singur partid politic de avangardă deține monopolul constituțional asupra instituțiilor statului.',
  },
  absolute_monarchy: {
    label: 'Monarhie absolută',
    shortLabel: 'Monarhie absolută',
    description: 'Monarhul guvernează direct sau numește executivul fără ca acesta să depindă de votul de încredere al parlamentului.',
  },
  military_transitional: {
    label: 'Juntă militară / Tranziție',
    shortLabel: 'Militar / Tranziție',
    description: 'Forțele armate sau un consiliu interimar neales exercită autoritatea executivă supremă.',
  },
};

export const TERRITORIAL_RO: Record<TerritorialStructure, LocalizedOption> = {
  unitary: {
    label: 'Stat unitar',
    shortLabel: 'Unitar',
    description: 'Guvernul central deține suveranitatea constituțională supremă; unitățile locale au atribuții administrative delegate.',
  },
  devolved_unitary: {
    label: 'Unitar descentralizat / regionalizat',
    shortLabel: 'Unitar regionalizat',
    description: 'Stat formal unitar care acordă autonomie legislativă substanțială regiunilor, provinciilor sau teritoriilor speciale.',
  },
  federal: {
    label: 'Stat federal',
    shortLabel: 'Federal',
    description: 'Suveranitate împărțită constituțional între guvernul federal și statele, provinciile sau cantoanele componente.',
  },
};

export const LEGISLATURE_RO: Record<LegislatureType, LocalizedOption> = {
  unicameral: {
    label: 'Unicameral',
    shortLabel: 'Unicameral',
    description: 'O singură cameră legislativă.',
  },
  bicameral: {
    label: 'Bicameral',
    shortLabel: 'Bicameral',
    description: 'Două camere legislative (cameră inferioară + cameră superioară / senat).',
  },
  none: {
    label: 'Fără / Suspendat',
    shortLabel: 'Fără / Suspendat',
    description: 'Nu există parlament legislativ sau acesta este dizolvat ori strict consultativ.',
  },
};

export const ELECTORAL_RO: Record<ElectoralSystem, LocalizedOption> = {
  pr: {
    label: 'Reprezentare proporțională (RP)',
    shortLabel: 'Proporțional (RP)',
    description: 'Liste de partid sau vot transferabil (STV) care alocă mandatele aproximativ proporțional cu ponderea voturilor.',
  },
  majoritarian: {
    label: 'Majoritar / Uninominal (FPTP)',
    shortLabel: 'Majoritar / FPTP',
    description: 'Circumscripții uninominale cu majoritate relativă, două tururi de scrutin sau vot preferențial.',
  },
  mixed: {
    label: 'Sistem mixt (MMP / Paralel)',
    shortLabel: 'Sistem mixt',
    description: 'Combină mandate câștigate în circumscripții uninominale cu mandate alocate proporțional pe liste de partid.',
  },
  indirect_none: {
    label: 'Indirect / Numit / Fără',
    shortLabel: 'Indirect / Fără',
    description: 'Legislativul este ales indirect, numit de conducători/juntă sau inexistent.',
  },
};

export const PARTY_RO: Record<PartySystem, LocalizedOption> = {
  multi_party: {
    label: 'Sistem multipartidist',
    shortLabel: 'Multipartidist',
    description: 'Trei sau mai multe partide relevante concurează regulat și formează guverne sau coaliții.',
  },
  two_party: {
    label: 'Sistem bipartidist',
    shortLabel: 'Bipartidist',
    description: 'Două partide majore domină alegerile și alternează regulat la guvernare.',
  },
  dominant_party: {
    label: 'Partid dominant',
    shortLabel: 'Partid dominant',
    description: 'Există legal mai multe partide, însă unul singur câștigă consecvent controlul executiv și legislativ.',
  },
  one_party: {
    label: 'Sistem cu partid unic',
    shortLabel: 'Partid unic',
    description: 'Un singur partid politic are dreptul legal de a deține puterea.',
  },
  non_partisan: {
    label: 'Fără partide / Interzise',
    shortLabel: 'Fără partide',
    description: 'Partidele politice formale lipsesc prin tradiție civică sau sunt interzise de monarhii ori junte.',
  },
};

export const BLOC_RO: Record<BlocId, { name: string; fullName: string }> = {
  EU: { name: 'UE', fullName: 'Uniunea Europeană' },
  NATO: { name: 'NATO', fullName: 'Organizația Tratatului Atlanticului de Nord' },
  BRICS: { name: 'BRICS+', fullName: 'Blocul interguvernamental BRICS+' },
  OECD: { name: 'OCDE', fullName: 'Organizația pentru Cooperare și Dezvoltare Economică' },
  ASEAN: { name: 'ASEAN', fullName: 'Asociația Națiunilor din Asia de Sud-Est' },
  G7: { name: 'G7', fullName: 'Grupul celor Șapte' },
  G20: { name: 'G20', fullName: 'Grupul celor Douăzeci' },
  UNSC_P5: { name: 'CS ONU P5', fullName: 'Membrii Permanenți ai Consiliului de Securitate ONU' },
  COMMONWEALTH: { name: 'Commonwealth', fullName: 'Commonwealth of Nations' },
  AU: { name: 'Uniunea Africană', fullName: 'Uniunea Africană (UA)' },
  OAS: { name: 'OSA', fullName: 'Organizația Statelor Americane' },
  ARAB_LEAGUE: { name: 'Liga Arabă', fullName: 'Liga Statelor Arabe' },
  MERCOSUR: { name: 'Mercosur', fullName: 'Piața Comună a Sudului' },
  OPEC: { name: 'OPEC', fullName: 'Organizația Țărilor Exportatoare de Petrol' },
  SCO: { name: 'OCS', fullName: 'Organizația de Cooperare de la Shanghai' },
  EFTA: { name: 'AELS', fullName: 'Asociația Europeană a Liberului Schimb' },
  PIF: { name: 'PIF', fullName: 'Forumul Insulelor din Pacific' },
  CARICOM: { name: 'CARICOM', fullName: 'Comunitatea Caraibelor' },
};

export function getFormOption(id: FormOfState, lang: Language): LocalizedOption {
  if (lang === 'ro') return FORM_RO[id];
  return FORM_OF_STATE_OPTIONS.find((o) => o.id === id) || FORM_OF_STATE_OPTIONS[0];
}

export function getRegimeOption(id: RegimeType, lang: Language): LocalizedOption {
  if (lang === 'ro') return REGIME_RO[id];
  return REGIME_TYPE_OPTIONS.find((o) => o.id === id) || REGIME_TYPE_OPTIONS[0];
}

export function getSystemOption(id: SystemOfGovernment, lang: Language): LocalizedOption {
  if (lang === 'ro') return SYSTEM_RO[id];
  return SYSTEM_OF_GOV_OPTIONS.find((o) => o.id === id) || SYSTEM_OF_GOV_OPTIONS[0];
}

export function getTerritorialOption(id: TerritorialStructure, lang: Language): LocalizedOption {
  if (lang === 'ro') return TERRITORIAL_RO[id];
  return TERRITORIAL_OPTIONS.find((o) => o.id === id) || TERRITORIAL_OPTIONS[0];
}

export function getLegislatureOption(id: LegislatureType, lang: Language): LocalizedOption {
  if (lang === 'ro') return LEGISLATURE_RO[id];
  return LEGISLATURE_OPTIONS.find((o) => o.id === id) || LEGISLATURE_OPTIONS[0];
}

export function getElectoralOption(id: ElectoralSystem, lang: Language): LocalizedOption {
  if (lang === 'ro') return ELECTORAL_RO[id];
  return ELECTORAL_OPTIONS.find((o) => o.id === id) || ELECTORAL_OPTIONS[0];
}

export function getPartyOption(id: PartySystem, lang: Language): LocalizedOption {
  if (lang === 'ro') return PARTY_RO[id];
  return PARTY_SYSTEM_OPTIONS.find((o) => o.id === id) || PARTY_SYSTEM_OPTIONS[0];
}

export function getBlocLabel(id: BlocId, lang: Language): { name: string; fullName: string } {
  return lang === 'ro' ? BLOC_RO[id] : BLOC_METADATA[id];
}

/* -------------------------------------------------------------------------- */
/* General UI Strings                                                         */
/* -------------------------------------------------------------------------- */

export const UI_TEXT = {
  en: {
    subtitle: 'Comparative Politics & Geography',
    glossary: 'Glossary',
    daily: 'Daily',
    practiceMode: 'Practice Mode',
    newBtn: 'New',
    rotated: 'Rotated',
    skipToQuiz: 'Reveal country & skip to Political Science rounds',
    solvedIn: (n: number) => `Solved in ${n}/6`,
    revealed: 'Revealed',
    guessPlaceholder: 'Type a sovereign state...',
    guessBtn: 'Guess',
    guessSlot: (n: number) => `Guess ${n} / 6`,
    tabForm: 'Form',
    tabSystem: 'System',
    tabRegime: 'Regime',
    tabStructure: 'Structure',
    tabElectoral: 'Electoral',
    tabBlocs: 'Blocs',
    tabDossier: 'Dossier',
    titleForm: 'Form of State',
    titleSystem: 'System of Government',
    titleRegime: 'Regime Classification',
    titleStructure: 'State Architecture',
    titleElectoral: 'Electoral & Party System',
    titleBlocs: 'International Blocs',
    blocsHint: 'Select all memberships (or none if outside all 8).',
    labelTerritorial: 'Territorial Structure',
    labelLegislature: 'Legislature',
    labelElectoral: 'Electoral System',
    labelParty: 'Party System',
    correct: 'Correct!',
    answerPrefix: 'Answer:',
    headOfState: 'Head of State',
    legislatureLabel: 'Legislature',
    next: 'Next →',
    viewDossier: 'View Political Dossier →',
    submit: 'Submit',
    noneSelected: 'None selected',
    selectedCount: (n: number) => `${n} selected`,
    exactMatch: 'Exact match!',
    outsideBlocs: 'Outside all 8 tracked blocs.',
    matchedBlocs: (hits: number, total: number, fp: number) =>
      `Matched ${hits}/${total}${fp > 0 ? ` (${fp} extra)` : ''}`,
    democratic: 'Democratic',
    totalitarian: 'Totalitarian',
    dossierTitle: 'Political Dossier',
    dossierCompleteBadge: (score: number, total: number) => `Completed · ${score}/${total} Poli-Sci`,
    dossierReviewRounds: '← Review Rounds',
    fieldNoteTitle: 'Comparative Politics Field Note',
    shareResults: 'Share Results',
    copiedResults: 'Copied Results Grid!',
    playPractice: 'Play Unlimited Practice',
    nextPractice: 'Next Practice Country',
    noneTrackedBlocs: 'None of tracked blocs',
    footer:
      'PoliWorldle · 195 Sovereign States · Grounded in Comparative Politics Typologies (EIU / V-Dem / Linz–Stepan)',
    helpTitle: 'How to Play PoliWorldle',
    helpIntro:
      'PoliWorldle pairs Worldle silhouette guessing with six Comparative Politics sections covering all 195 sovereign states.',
    helpPhase1Title: 'Phase 1 — Identify the Sovereign State (6 Guesses)',
    helpPhase1Body:
      'Study the silhouette and submit a guess. Each incorrect guess shows distance, compass bearing, and proximity percentage toward the mystery state.',
    helpPhase2Title: 'Phase 2 — Six Political Science Sections + Finale Dossier',
    helpTip:
      'Use the ← / → arrows (or keyboard arrow keys) to navigate sections, and hover or tap any i icon for spoiler-free definitions.',
    glossaryTitle: 'Comparative Politics Glossary',
    glossaryRegimesIntro:
      'Regime tiers synthesize the Economist Intelligence Unit (EIU) Democracy Index, V-Dem Regimes of the World, and Juan Linz & Alfred Stepan’s classic distinction between authoritarianism and totalitarianism.',
    glossaryTabRegimes: 'Regimes',
    glossaryTabForms: 'Forms of State',
    glossaryTabSystems: 'Gov Systems',
    glossaryTabInstitutions: 'Institutions',
    glossaryTabBlocs: 'Blocs',
    statsTitle: 'Your PoliWorldle Statistics',
    statPlayed: 'Played',
    statWinPct: 'Win %',
    statStreak: 'Daily Streak',
    statBestStreak: 'Best Streak',
    statGuessDist: 'Silhouette Guess Distribution',
    statMastery: 'Political Science Mastery',
    settingsTitle: 'Settings',
    settingLanguage: 'Language',
    settingLanguageDesc: 'Switch interface, taxonomy, countries, and all 195 field notes.',
    settingUnit: 'Distance Unit',
    settingUnitDesc: 'Display guess distances in kilometers or miles.',
    settingTheme: 'Visual Theme',
    settingThemeDesc: 'Diplomatic Atlas (Light) or Night Briefing (Dark).',
    themeLight: 'Light',
    themeDark: 'Dark',
    settingRotate: 'Rotate Silhouette (Hard Mode)',
    settingRotateDesc: 'Randomly rotates the outline until revealed (applies on new rounds).',
    prevSection: 'Previous section',
    nextSection: 'Next section',
  },
  ro: {
    subtitle: 'Politică Comparată & Geografie',
    glossary: 'Glosar',
    daily: 'Zilnic',
    practiceMode: 'Antrenament',
    newBtn: 'Nou',
    rotated: 'Rotit',
    skipToQuiz: 'Dezvăluie țara și treci la întrebările de Științe Politice',
    solvedIn: (n: number) => `Ghicit din ${n}/6`,
    revealed: 'Dezvăluit',
    guessPlaceholder: 'Scrie un stat suveran...',
    guessBtn: 'Ghicește',
    guessSlot: (n: number) => `Încercarea ${n} / 6`,
    tabForm: 'Formă',
    tabSystem: 'Sistem',
    tabRegime: 'Regim',
    tabStructure: 'Structură',
    tabElectoral: 'Electoral',
    tabBlocs: 'Blocuri',
    tabDossier: 'Dosar',
    titleForm: 'Forma de guvernământ (Stat)',
    titleSystem: 'Sistemul de guvernare',
    titleRegime: 'Clasificarea regimului',
    titleStructure: 'Arhitectura statului',
    titleElectoral: 'Sistem electoral & de partide',
    titleBlocs: 'Blocuri internaționale',
    blocsHint: 'Selectează toate organizațiile din care face parte (sau niciuna).',
    labelTerritorial: 'Structură teritorială',
    labelLegislature: 'Legislativ',
    labelElectoral: 'Sistem electoral',
    labelParty: 'Sistem de partide',
    correct: 'Corect!',
    answerPrefix: 'Răspuns:',
    headOfState: 'Șeful statului',
    legislatureLabel: 'Legislativ',
    next: 'Următorul →',
    viewDossier: 'Vezi Dosarul Politic →',
    submit: 'Confirmă',
    noneSelected: 'Niciuna selectată',
    selectedCount: (n: number) => `${n} selectate`,
    exactMatch: 'Potrivire perfectă!',
    outsideBlocs: 'Nu aparține niciunuia dintre cele 8 blocuri.',
    matchedBlocs: (hits: number, total: number, fp: number) =>
      `${hits}/${total} corecte${fp > 0 ? ` (${fp} în plus)` : ''}`,
    democratic: 'Democratic',
    totalitarian: 'Totalitar',
    dossierTitle: 'Dosar Politic',
    dossierCompleteBadge: (score: number, total: number) => `Finalizat · ${score}/${total} Șt. Politice`,
    dossierReviewRounds: '← Revizuiește rundele',
    fieldNoteTitle: 'Notă de Politică Comparată',
    shareResults: 'Distribuie rezultatul',
    copiedResults: 'Rezultat copiat!',
    playPractice: 'Joacă modul Antrenament',
    nextPractice: 'Următoarea țară',
    noneTrackedBlocs: 'Niciunul dintre blocurile urmărite',
    footer:
      'PoliWorldle · 195 de state suverane · Bazat pe tipologii de Politică Comparată (EIU / V-Dem / Linz–Stepan)',
    helpTitle: 'Cum se joacă PoliWorldle',
    helpIntro:
      'PoliWorldle îmbină ghicirea siluetei în stil Worldle cu șase secțiuni de Politică Comparată pentru toate cele 195 de state suverane.',
    helpPhase1Title: 'Etapa 1 — Identifică statul suveran (6 încercări)',
    helpPhase1Body:
      'Analizează silueta și introdu un stat. Fiecare încercare greșită îți arată distanța, direcția cardinală și procentul de proximitate.',
    helpPhase2Title: 'Etapa 2 — Șase secțiuni de Științe Politice + Dosarul Final',
    helpTip:
      'Folosește săgețile ← / → (sau tastele săgeți) pentru a naviga între secțiuni și atinge simbolul i pentru definiții fără spoilere.',
    glossaryTitle: 'Glosar de Politică Comparată',
    glossaryRegimesIntro:
      'Nivelurile de regim sintetizează Indicele Democrației EIU, clasificarea V-Dem (Regimes of the World) și distincția clasică Linz–Stepan între autoritarism și totalitarism.',
    glossaryTabRegimes: 'Regimuri',
    glossaryTabForms: 'Forme de stat',
    glossaryTabSystems: 'Sisteme',
    glossaryTabInstitutions: 'Instituții',
    glossaryTabBlocs: 'Blocuri',
    statsTitle: 'Statisticile tale PoliWorldle',
    statPlayed: 'Jucate',
    statWinPct: '% Victorii',
    statStreak: 'Serie zilnică',
    statBestStreak: 'Record serie',
    statGuessDist: 'Distribuția încercărilor',
    statMastery: 'Acuratețe Științe Politice',
    settingsTitle: 'Setări',
    settingLanguage: 'Limbă',
    settingLanguageDesc: 'Comută interfața, taxonomia, țările și toate cele 195 de note.',
    settingUnit: 'Unitate de distanță',
    settingUnitDesc: 'Afișează distanțele în kilometri sau mile.',
    settingTheme: 'Temă vizuală',
    settingThemeDesc: 'Atlas Diplomatic (Luminos) sau Briefing de Noapte (Întunecat).',
    themeLight: 'Luminos',
    themeDark: 'Întunecat',
    settingRotate: 'Rotește silueta (Dificil)',
    settingRotateDesc: 'Rotește aleatoriu conturul până la dezvăluire (pentru rundele noi).',
    prevSection: 'Secțiunea anterioară',
    nextSection: 'Secțiunea următoare',
  },
} as const;
