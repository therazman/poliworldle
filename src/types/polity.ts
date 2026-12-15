export type FormOfState =
  | 'republic'
  | 'constitutional_monarchy'
  | 'semi_constitutional_monarchy'
  | 'absolute_monarchy'
  | 'theocratic_republic'
  | 'ecclesiastical_monarchy';

export type RegimeType =
  | 'full_democracy'
  | 'flawed_democracy'
  | 'hybrid'
  | 'authoritarian'
  | 'totalitarian';

export type SystemOfGovernment =
  | 'presidential'
  | 'semi_presidential'
  | 'parliamentary'
  | 'assembly_independent'
  | 'one_party'
  | 'absolute_monarchy'
  | 'military_transitional';

export type TerritorialStructure = 'unitary' | 'devolved_unitary' | 'federal';

export type LegislatureType = 'unicameral' | 'bicameral' | 'none';

export type ElectoralSystem = 'pr' | 'majoritarian' | 'mixed' | 'indirect_none';

export type PartySystem =
  | 'multi_party'
  | 'two_party'
  | 'dominant_party'
  | 'one_party'
  | 'non_partisan';

export type BlocId =
  | 'EU'
  | 'NATO'
  | 'BRICS'
  | 'OECD'
  | 'ASEAN'
  | 'G7'
  | 'G20'
  | 'UNSC_P5'
  | 'COMMONWEALTH'
  | 'AU'
  | 'OAS'
  | 'ARAB_LEAGUE'
  | 'MERCOSUR'
  | 'OPEC'
  | 'SCO'
  | 'EFTA'
  | 'PIF'
  | 'CARICOM';

export interface GeoCountry {
  cca2: string;
  cca3: string;
  ccn3: string;
  name: string;
  officialName: string;
  altSpellings: string[];
  capital: string[];
  borders: string[];
  latlng: [number, number];
  region: string;
  subregion: string;
  area: number;
  silhouettePath?: string;
}

export interface PolityProfile {
  cca2: string;
  formOfState: FormOfState;
  regimeType: RegimeType;
  systemOfGovernment: SystemOfGovernment;
  territorialStructure: TerritorialStructure;
  legislature: LegislatureType;
  electoralSystem: ElectoralSystem;
  partySystem: PartySystem;
  blocs: BlocId[];
  headOfStateTitle: string;
  legislatureName?: string;
  poliSciNote: string;
}

export type CountryRecord = GeoCountry & PolityProfile;

export type CompassDirection = 'N' | 'NE' | 'E' | 'SE' | 'S' | 'SW' | 'W' | 'NW';

export interface GuessEntry {
  cca2: string;
  distanceKm: number;
  bearing: number;
  direction: CompassDirection;
  proximity: number;
  isCorrect: boolean;
}

export type BonusTabId =
  | 'form'
  | 'system'
  | 'regime'
  | 'architecture'
  | 'electoral'
  | 'blocs';

export interface BonusProgress {
  form?: {
    selected: FormOfState;
    correct: boolean;
  };
  regime?: {
    selected: RegimeType;
    correct: boolean;
  };
  system?: {
    selected: SystemOfGovernment;
    correct: boolean;
  };
  architecture?: {
    territorial: TerritorialStructure;
    legislature: LegislatureType;
    territorialCorrect: boolean;
    legislatureCorrect: boolean;
  };
  electoral?: {
    electoralSystem: ElectoralSystem;
    partySystem: PartySystem;
    electoralCorrect: boolean;
    partyCorrect: boolean;
  };
  blocs?: {
    selected: BlocId[];
    exactMatch: boolean;
    hits: number;
    totalExpected: number;
    falsePositives: number;
  };
}

export type GameMode = 'daily' | 'practice';
export type RegionFilter = 'All' | 'Europe' | 'Americas' | 'Asia' | 'Africa' | 'Oceania';

export interface GameSession {
  mode: GameMode;
  dateKey?: string;
  puzzleNumber?: number;
  targetCca2: string;
  rotationDeg: number;
  guesses: GuessEntry[];
  status: 'playing' | 'won' | 'lost';
  bonus: BonusProgress;
}

export type Language = 'en' | 'ro';

export interface UserSettings {
  unit: 'km' | 'mi';
  theme: 'light' | 'dark';
  rotateSilhouette: boolean;
  lang: Language;
}

export interface CategoryStat {
  correct: number;
  total: number;
}

export interface UserStats {
  gamesPlayed: number;
  gamesWon: number;
  currentStreak: number;
  maxStreak: number;
  lastDailyDate?: string;
  guessDistribution: Record<1 | 2 | 3 | 4 | 5 | 6, number>;
  categoryStats: Record<
    'form' | 'regime' | 'system' | 'architecture' | 'electoral' | 'blocs',
    CategoryStat
  >;
}
