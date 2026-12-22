import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  ALL_POLITY_PROFILES,
  BLOC_METADATA,
  COUNTRIES,
  COUNTRY_BY_CCA2,
  ELECTORAL_OPTIONS,
  FORM_OF_STATE_OPTIONS,
  LEGISLATURE_OPTIONS,
  PARTY_SYSTEM_OPTIONS,
  REGIME_TYPE_OPTIONS,
  SYSTEM_OF_GOV_OPTIONS,
  TERRITORIAL_OPTIONS,
} from '../polity';
import { RO_POLITY_BY_CCA2 } from '../polity/ro';
import {
  ELECTORAL_RO,
  FORM_RO,
  LEGISLATURE_RO,
  PARTY_RO,
  REGIME_RO,
  SYSTEM_RO,
  TERRITORIAL_RO,
} from '../../i18n/translations';

const PUBLIC_DIR = path.resolve(process.cwd(), 'public');

describe('195 Sovereign States Dataset Integrity', () => {
  it('contains exactly 195 unique sovereign states with 1:1 geo/polity parity', () => {
    expect(COUNTRIES).toHaveLength(195);
    expect(ALL_POLITY_PROFILES).toHaveLength(195);

    const cca2Set = new Set(COUNTRIES.map((c) => c.cca2));
    expect(cca2Set.size).toBe(195);
    expect(COUNTRY_BY_CCA2.size).toBe(195);
  });

  it('has valid on-demand SVG silhouettes, 4x3 flags, coordinates, capitals, and borders for every state', () => {
    for (const c of COUNTRIES) {
      const silFile = path.join(PUBLIC_DIR, 'silhouettes', `${c.cca2}.json`);
      expect(fs.existsSync(silFile), `${c.cca2} missing silhouette file`).toBe(true);
      const silData = JSON.parse(fs.readFileSync(silFile, 'utf8')) as {
        d: string;
        viewBox?: string;
      };
      expect(silData.d.length, `${c.cca2} empty silhouette`).toBeGreaterThan(20);
      expect(silData.viewBox?.length, `${c.cca2} missing viewBox`).toBeGreaterThan(4);

      const flagFile = path.join(PUBLIC_DIR, 'flags', `${c.cca2.toLowerCase()}.svg`);
      expect(fs.existsSync(flagFile), `${c.cca2} missing flag SVG`).toBe(true);

      expect(c.latlng).toHaveLength(2);
      expect(Number.isFinite(c.latlng[0])).toBe(true);
      expect(Number.isFinite(c.latlng[1])).toBe(true);
      expect(c.capital.length).toBeGreaterThan(0);

      for (const b of c.borders) {
        expect(COUNTRY_BY_CCA2.has(b), `${c.cca2} invalid border ${b}`).toBe(true);
        expect(b).not.toBe(c.cca2);
      }
    }
  });

  it('conforms strictly to Political Science taxonomy enums and has rich metadata', () => {
    const validForms = new Set(FORM_OF_STATE_OPTIONS.map((o) => o.id));
    const validRegimes = new Set(REGIME_TYPE_OPTIONS.map((o) => o.id));
    const validSystems = new Set(SYSTEM_OF_GOV_OPTIONS.map((o) => o.id));
    const validTerritorial = new Set(TERRITORIAL_OPTIONS.map((o) => o.id));
    const validLeg = new Set(LEGISLATURE_OPTIONS.map((o) => o.id));
    const validElectoral = new Set(ELECTORAL_OPTIONS.map((o) => o.id));
    const validParty = new Set(PARTY_SYSTEM_OPTIONS.map((o) => o.id));
    const validBlocs = new Set(Object.keys(BLOC_METADATA));

    for (const c of COUNTRIES) {
      expect(validForms.has(c.formOfState), `${c.cca2} formOfState`).toBe(true);
      expect(validRegimes.has(c.regimeType), `${c.cca2} regimeType`).toBe(true);
      expect(validSystems.has(c.systemOfGovernment), `${c.cca2} system`).toBe(true);
      expect(validTerritorial.has(c.territorialStructure), `${c.cca2} territorial`).toBe(true);
      expect(validLeg.has(c.legislature), `${c.cca2} legislature`).toBe(true);
      expect(validElectoral.has(c.electoralSystem), `${c.cca2} electoral`).toBe(true);
      expect(validParty.has(c.partySystem), `${c.cca2} partySystem`).toBe(true);
      expect(c.headOfStateTitle.trim().length, `${c.cca2} headOfStateTitle`).toBeGreaterThan(2);
      expect(c.poliSciNote.trim().length, `${c.cca2} poliSciNote`).toBeGreaterThan(25);

      const blocSet = new Set(c.blocs);
      expect(blocSet.size, `${c.cca2} duplicate blocs`).toBe(c.blocs.length);
      for (const b of c.blocs) {
        expect(validBlocs.has(b), `${c.cca2} invalid bloc ${b}`).toBe(true);
      }
    }
  });

  it('includes all five regime tiers including totalitarian edge cases', () => {
    const tiers = new Set(COUNTRIES.map((c) => c.regimeType));
    expect(tiers.has('full_democracy')).toBe(true);
    expect(tiers.has('flawed_democracy')).toBe(true);
    expect(tiers.has('hybrid')).toBe(true);
    expect(tiers.has('authoritarian')).toBe(true);
    expect(tiers.has('totalitarian')).toBe(true);
  });

  it('has complete Romanian head-of-state and Poli-Sci field notes for all 195 states', () => {
    for (const c of COUNTRIES) {
      const ro = RO_POLITY_BY_CCA2[c.cca2];
      expect(ro, `Missing Romanian translation for ${c.cca2} (${c.name})`).toBeDefined();
      expect(ro.headOfStateTitle.trim().length, `${c.cca2} RO headOfStateTitle`).toBeGreaterThan(2);
      expect(ro.poliSciNote.trim().length, `${c.cca2} RO poliSciNote`).toBeGreaterThan(25);
    }
  });

  it('keeps all EN and RO option tooltips free of country-name spoilers', () => {
    const spoilerPatterns = [
      /\bUK\b/i,
      /\bSpain\b/i,
      /\bItaly\b/i,
      /\bVatican\b/i,
      /\bSwitzerland\b/i,
      /\bSouth Africa\b/i,
      /\bChina\b/i,
      /\bVietnam\b/i,
      /\bCuba\b/i,
      /\bGermany\b/i,
      /\bJapan\b/i,
      /\bNew Zealand\b/i,
      /\bGhana\b/i,
      /\bJamaica\b/i,
      /\bPacific\b/i,
    ];

    const allDescriptions = [
      ...FORM_OF_STATE_OPTIONS.map((o) => o.description),
      ...REGIME_TYPE_OPTIONS.map((o) => o.description),
      ...SYSTEM_OF_GOV_OPTIONS.map((o) => o.description),
      ...TERRITORIAL_OPTIONS.map((o) => o.description),
      ...LEGISLATURE_OPTIONS.map((o) => o.description),
      ...ELECTORAL_OPTIONS.map((o) => o.description),
      ...PARTY_SYSTEM_OPTIONS.map((o) => o.description),
      ...Object.values(FORM_RO).map((o) => o.description),
      ...Object.values(REGIME_RO).map((o) => o.description),
      ...Object.values(SYSTEM_RO).map((o) => o.description),
      ...Object.values(TERRITORIAL_RO).map((o) => o.description),
      ...Object.values(LEGISLATURE_RO).map((o) => o.description),
      ...Object.values(ELECTORAL_RO).map((o) => o.description),
      ...Object.values(PARTY_RO).map((o) => o.description),
    ];

    for (const desc of allDescriptions) {
      for (const pat of spoilerPatterns) {
        expect(pat.test(desc), `Spoiler "${pat}" found in "${desc}"`).toBe(false);
      }
    }
  });
});
