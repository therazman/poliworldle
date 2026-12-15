import type { Language, PolityProfile } from '../../../types/polity';
import { RO_EUROPE, type RoPolityText } from './europe';
import { RO_AMERICAS } from './americas';
import { RO_OCEANIA } from './oceania';
import { RO_ASIA } from './asia';
import { RO_AFRICA } from './africa';

export const RO_POLITY_BY_CCA2: Record<string, RoPolityText> = {
  ...RO_EUROPE,
  ...RO_AMERICAS,
  ...RO_OCEANIA,
  ...RO_ASIA,
  ...RO_AFRICA,
};

export function getLocalizedPolityText(
  profile: PolityProfile,
  lang: Language,
): { headOfStateTitle: string; poliSciNote: string } {
  if (lang === 'ro') {
    const ro = RO_POLITY_BY_CCA2[profile.cca2];
    if (ro) return ro;
  }
  return {
    headOfStateTitle: profile.headOfStateTitle,
    poliSciNote: profile.poliSciNote,
  };
}
