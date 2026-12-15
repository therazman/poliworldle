import geoCountriesRaw from '../geoCountries.json';
import type {
  BlocId,
  CountryRecord,
  ElectoralSystem,
  FormOfState,
  GeoCountry,
  LegislatureType,
  PartySystem,
  PolityProfile,
  RegimeType,
  SystemOfGovernment,
  TerritorialStructure,
} from '../../types/polity';
import { EUROPE_POLITY } from './europe';
import { AMERICAS_POLITY } from './americas';
import { ASIA_POLITY } from './asia';
import { AFRICA_POLITY } from './africa';
import { OCEANIA_POLITY } from './oceania';

export const ALL_POLITY_PROFILES: PolityProfile[] = [
  ...EUROPE_POLITY,
  ...AMERICAS_POLITY,
  ...ASIA_POLITY,
  ...AFRICA_POLITY,
  ...OCEANIA_POLITY,
];

const polityByCca2 = new Map<string, PolityProfile>(
  ALL_POLITY_PROFILES.map((p) => [p.cca2, p]),
);

const geoCountries = geoCountriesRaw as GeoCountry[];

export const COUNTRIES: CountryRecord[] = geoCountries.map((geo) => {
  const polity = polityByCca2.get(geo.cca2);
  if (!polity) {
    throw new Error(`Missing PolityProfile for sovereign state: ${geo.cca2} (${geo.name})`);
  }
  return { ...geo, ...polity };
});

export const COUNTRY_BY_CCA2 = new Map<string, CountryRecord>(
  COUNTRIES.map((c) => [c.cca2, c]),
);

/* -------------------------------------------------------------------------- */
/* Canonical Labels, Descriptions & Comparative Politics Taxonomy Metadata    */
/* -------------------------------------------------------------------------- */

export interface OptionMeta<T extends string> {
  id: T;
  label: string;
  shortLabel: string;
  description: string;
}

export const FORM_OF_STATE_OPTIONS: OptionMeta<FormOfState>[] = [
  {
    id: 'republic',
    label: 'Republic',
    shortLabel: 'Republic',
    description: 'Head of state is non-hereditary (elected president, council, or assembly appointee).',
  },
  {
    id: 'constitutional_monarchy',
    label: 'Constitutional Monarchy',
    shortLabel: 'Const. Monarchy',
    description: 'Hereditary or elective monarch serves primarily as a ceremonial/symbolic head of state under a constitution.',
  },
  {
    id: 'semi_constitutional_monarchy',
    label: 'Semi-Constitutional Monarchy',
    shortLabel: 'Semi-Const. Monarchy',
    description: 'Monarch shares governance with an elected parliament while retaining major executive or veto powers.',
  },
  {
    id: 'absolute_monarchy',
    label: 'Absolute Monarchy',
    shortLabel: 'Absolute Monarchy',
    description: 'Monarch exercises supreme, legally unchecked executive and legislative authority.',
  },
  {
    id: 'theocratic_republic',
    label: 'Theocratic Republic / Emirate',
    shortLabel: 'Theocratic State',
    description: 'Sovereignty and top state institutions are formally subordinate to clerical or religious authority.',
  },
  {
    id: 'ecclesiastical_monarchy',
    label: 'Ecclesiastical Monarchy',
    shortLabel: 'Eccl. Monarchy',
    description: 'Elective sovereign religious monarchy where a spiritual leader exercises supreme state authority.',
  },
];

export const REGIME_TYPE_OPTIONS: (OptionMeta<RegimeType> & {
  tierIndex: number;
  colorClass: string;
  badgeBg: string;
})[] = [
  {
    id: 'full_democracy',
    label: 'Full Democracy',
    shortLabel: 'Full Democracy',
    description: 'Free and fair elections, robust checks & balances, independent judiciary, and protected civil liberties.',
    tierIndex: 0,
    colorClass: 'bg-emerald-600',
    badgeBg: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30',
  },
  {
    id: 'flawed_democracy',
    label: 'Flawed Democracy',
    shortLabel: 'Flawed Democracy',
    description: 'Competitive, broadly free elections paired with governance weaknesses, polarization, or uneven media/institutional checks.',
    tierIndex: 1,
    colorClass: 'bg-teal-500',
    badgeBg: 'bg-teal-500/15 text-teal-700 dark:text-teal-300 border-teal-500/30',
  },
  {
    id: 'hybrid',
    label: 'Hybrid Regime',
    shortLabel: 'Hybrid Regime',
    description: 'Electoral competition exists alongside substantial irregularities, weak rule of law, or executive tilt ("competitive authoritarianism").',
    tierIndex: 2,
    colorClass: 'bg-amber-500',
    badgeBg: 'bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-500/30',
  },
  {
    id: 'authoritarian',
    label: 'Authoritarian Regime',
    shortLabel: 'Authoritarian',
    description: 'Political pluralism is absent or heavily restricted; elections (if held) are neither free nor fair, with limited civil liberties.',
    tierIndex: 3,
    colorClass: 'bg-orange-600',
    badgeBg: 'bg-orange-500/15 text-orange-800 dark:text-orange-300 border-orange-500/30',
  },
  {
    id: 'totalitarian',
    label: 'Totalitarian Regime',
    shortLabel: 'Totalitarian',
    description: 'Linz–Stepan extreme: totalizing official ideology, pervasive surveillance, zero autonomous civil society, and absolute state monopoly.',
    tierIndex: 4,
    colorClass: 'bg-rose-700',
    badgeBg: 'bg-rose-500/15 text-rose-800 dark:text-rose-300 border-rose-500/30',
  },
];

export const SYSTEM_OF_GOV_OPTIONS: OptionMeta<SystemOfGovernment>[] = [
  {
    id: 'presidential',
    label: 'Presidential',
    shortLabel: 'Presidential',
    description: 'Directly elected President is both Head of State and Head of Government with fixed term separate from the legislature.',
  },
  {
    id: 'semi_presidential',
    label: 'Semi-Presidential',
    shortLabel: 'Semi-Presidential',
    description: 'Dual executive: a directly elected President coexists with a Prime Minister and cabinet accountable to parliament.',
  },
  {
    id: 'parliamentary',
    label: 'Parliamentary',
    shortLabel: 'Parliamentary',
    description: 'Executive cabinet (Prime Minister) derives legitimacy from, and remains continuously accountable to, the legislature.',
  },
  {
    id: 'assembly_independent',
    label: 'Assembly-Independent / Directorial',
    shortLabel: 'Assembly-Indep.',
    description: 'Executive (president or collective council) is elected by parliament and blends head-of-state and head-of-government roles.',
  },
  {
    id: 'one_party',
    label: 'One-Party State',
    shortLabel: 'One-Party State',
    description: 'A single vanguard political party holds a constitutional monopoly over state institutions.',
  },
  {
    id: 'absolute_monarchy',
    label: 'Absolute Monarchy',
    shortLabel: 'Absolute Monarchy',
    description: 'Monarch directly governs or appoints the executive without binding parliamentary confidence.',
  },
  {
    id: 'military_transitional',
    label: 'Military / Transitional Junta',
    shortLabel: 'Military / Trans.',
    description: 'Armed forces or an unelected interim transitional council exercises supreme executive authority.',
  },
];

export const TERRITORIAL_OPTIONS: OptionMeta<TerritorialStructure>[] = [
  {
    id: 'unitary',
    label: 'Unitary State',
    shortLabel: 'Unitary',
    description: 'Central government holds supreme constitutional sovereignty; subnational units hold delegated administrative powers.',
  },
  {
    id: 'devolved_unitary',
    label: 'Devolved / Asymmetric Unitary',
    shortLabel: 'Devolved Unitary',
    description: 'Formally unitary state granting substantial legislative autonomy to regions, provinces, or special territories.',
  },
  {
    id: 'federal',
    label: 'Federal State',
    shortLabel: 'Federal',
    description: 'Constitutionally divided sovereignty between national government and subnational states/provinces/cantons.',
  },
];

export const LEGISLATURE_OPTIONS: OptionMeta<LegislatureType>[] = [
  {
    id: 'unicameral',
    label: 'Unicameral',
    shortLabel: 'Unicameral',
    description: 'Single legislative chamber.',
  },
  {
    id: 'bicameral',
    label: 'Bicameral',
    shortLabel: 'Bicameral',
    description: 'Two legislative chambers (lower house + upper house / senate).',
  },
  {
    id: 'none',
    label: 'None / Suspended',
    shortLabel: 'None / Suspended',
    description: 'No legislative parliament or legislature currently dissolved/advisory only.',
  },
];

export const ELECTORAL_OPTIONS: OptionMeta<ElectoralSystem>[] = [
  {
    id: 'pr',
    label: 'Proportional Representation (PR)',
    shortLabel: 'Proportional (PR)',
    description: 'Party list or STV systems allocating seats roughly in proportion to vote shares.',
  },
  {
    id: 'majoritarian',
    label: 'Majoritarian / FPTP',
    shortLabel: 'Majoritarian / FPTP',
    description: 'Single-member plurality (First-Past-the-Post), two-round runoff, or instant-runoff preferential voting.',
  },
  {
    id: 'mixed',
    label: 'Mixed (MMP / Parallel)',
    shortLabel: 'Mixed System',
    description: 'Combines single-member constituency seats with proportional party-list tiers (MMP or parallel).',
  },
  {
    id: 'indirect_none',
    label: 'Indirect / Appointed / None',
    shortLabel: 'Indirect / None',
    description: 'Legislature is indirectly chosen, appointed by rulers/junta, or non-existent.',
  },
];

export const PARTY_SYSTEM_OPTIONS: OptionMeta<PartySystem>[] = [
  {
    id: 'multi_party',
    label: 'Multi-Party System',
    shortLabel: 'Multi-Party',
    description: 'Three or more relevant parties regularly compete and form governments or coalitions.',
  },
  {
    id: 'two_party',
    label: 'Two-Party System',
    shortLabel: 'Two-Party',
    description: 'Two major parties dominate elections and regularly alternate in government.',
  },
  {
    id: 'dominant_party',
    label: 'Dominant-Party System',
    shortLabel: 'Dominant-Party',
    description: 'Multiple parties legally exist, but a single party consistently wins executive/legislative control.',
  },
  {
    id: 'one_party',
    label: 'One-Party System',
    shortLabel: 'One-Party',
    description: 'Only one political party is legally permitted to hold power.',
  },
  {
    id: 'non_partisan',
    label: 'Non-Partisan / Parties Banned',
    shortLabel: 'Non-Partisan',
    description: 'Formal political parties are absent by civic tradition or legally prohibited by monarchies or juntas.',
  },
];

export const BLOC_METADATA: Record<BlocId, { name: string; fullName: string }> = {
  EU: { name: 'EU', fullName: 'European Union' },
  NATO: { name: 'NATO', fullName: 'North Atlantic Treaty Organization' },
  BRICS: { name: 'BRICS+', fullName: 'BRICS Intergovernmental Bloc' },
  OECD: { name: 'OECD', fullName: 'Organisation for Economic Co-operation and Development' },
  ASEAN: { name: 'ASEAN', fullName: 'Association of Southeast Asian Nations' },
  G7: { name: 'G7', fullName: 'Group of Seven' },
  G20: { name: 'G20', fullName: 'Group of Twenty' },
  UNSC_P5: { name: 'UNSC P5', fullName: 'UN Security Council Permanent Five' },
  COMMONWEALTH: { name: 'Commonwealth', fullName: 'Commonwealth of Nations' },
  AU: { name: 'African Union', fullName: 'African Union (AU)' },
  OAS: { name: 'OAS', fullName: 'Organization of American States' },
  ARAB_LEAGUE: { name: 'Arab League', fullName: 'League of Arab States' },
  MERCOSUR: { name: 'Mercosur', fullName: 'Southern Common Market' },
  OPEC: { name: 'OPEC', fullName: 'Organization of the Petroleum Exporting Countries' },
  SCO: { name: 'SCO', fullName: 'Shanghai Cooperation Organisation' },
  EFTA: { name: 'EFTA', fullName: 'European Free Trade Association' },
  PIF: { name: 'PIF', fullName: 'Pacific Islands Forum' },
  CARICOM: { name: 'CARICOM', fullName: 'Caribbean Community' },
};

export function getOptionMeta<T extends string>(
  list: readonly OptionMeta<T>[],
  id: T,
): OptionMeta<T> {
  return list.find((o) => o.id === id) || list[0];
}
