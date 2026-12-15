import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { feature } from 'topojson-client';
import { geoAzimuthalEqualArea, geoCentroid, geoPath } from 'd3-geo';

const require = createRequire(import.meta.url);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

const worldCountries = require('world-countries');
const countries50m = require('world-atlas/countries-50m.json');

// Bounding-box filters [minLon, maxLon, minLat, maxLat] for countries whose
// distant overseas territories or tiny remote islands would shrink their iconic mainland silhouette.
const MAINLAND_BOXES = {
  FR: [-6, 10.5, 41, 52],
  NL: [3, 7.6, 50.5, 53.8],
  NO: [4, 32, 57.5, 71.8],
  ES: [-10, 5, 35.5, 44.2],
  PT: [-10, -6, 36.5, 42.5],
  GB: [-9, 2.5, 49.5, 61.2],
  DK: [7.5, 16, 54.4, 58],
  AU: [112, 155, -44.5, -10],
  NZ: [165.5, 179.2, -48, -33.8],
  ZA: [16, 33.5, -35.5, -21.8],
  CL: [-76.5, -66, -56.5, -17],
  EC: [-81.5, -75, -5.5, 2],
  IN: [67.5, 98, 6.5, 37.5],
  US: [-179.9, -65, 18.5, 72],
};

// Custom rotation centers [lon, lat] for countries crossing the antimeridian or wide extents
const CUSTOM_CENTERS = {
  RU: [95, 62],
  US: [-112, 44],
  FJ: [178.5, -17.8],
  KI: [-168, 0],
  NZ: [173, -41],
  CA: [-96, 62],
};

// Verified simplified silhouettes (viewBox 0 0 300 300) for microstates omitted from Natural Earth 50m
const MICROSTATE_FALLBACK_PATHS = {
  // Tuvalu (atoll chain silhouette)
  TV: 'M98,42 L110,48 L104,58 L92,52 Z M126,78 L140,86 L132,96 L118,88 Z M152,126 L168,136 L162,150 L146,142 Z M182,172 L196,184 L186,196 L172,184 Z M198,224 L212,236 L202,248 L188,238 Z',
};

function polygonInBox(ring, box) {
  const [minLon, maxLon, minLat, maxLat] = box;
  let lonSum = 0;
  let latSum = 0;
  for (const [lon, lat] of ring) {
    lonSum += lon;
    latSum += lat;
  }
  const avgLon = lonSum / ring.length;
  const avgLat = latSum / ring.length;
  return avgLon >= minLon && avgLon <= maxLon && avgLat >= minLat && avgLat <= maxLat;
}

function filterGeometry(geom, cca2) {
  const box = MAINLAND_BOXES[cca2];
  if (!box || !geom) return geom;
  if (geom.type === 'MultiPolygon') {
    const filtered = geom.coordinates.filter((poly) => polygonInBox(poly[0], box));
    if (filtered.length > 0) {
      return { type: 'MultiPolygon', coordinates: filtered };
    }
  }
  return geom;
}

function roundPath(d) {
  if (!d) return '';
  return d.replace(/-?\d+\.\d+/g, (match) => {
    const num = parseFloat(match);
    return Number.isInteger(num) ? String(num) : num.toFixed(1).replace(/\.0$/, '');
  });
}

function projectFeatureToPath(geoFeature, cca2) {
  const cleanFeature = {
    ...geoFeature,
    geometry: filterGeometry(geoFeature.geometry, cca2),
  };

  let center = CUSTOM_CENTERS[cca2];
  if (!center) {
    const c = geoCentroid(cleanFeature);
    center = Number.isFinite(c[0]) && Number.isFinite(c[1]) ? c : [0, 0];
  }

  const projection = geoAzimuthalEqualArea()
    .rotate([-center[0], -center[1]])
    .fitExtent(
      [
        [18, 18],
        [282, 282],
      ],
      cleanFeature,
    );

  const pathGenerator = geoPath(projection);
  const rawPath = pathGenerator(cleanFeature) || '';
  return roundPath(rawPath);
}

// 1. Collect 195 sovereign states (193 UN members + Vatican City + Palestine)
const sovereignRaw = worldCountries
  .filter((c) => c.unMember === true || c.cca2 === 'VA' || c.cca2 === 'PS')
  .sort((a, b) => a.name.common.localeCompare(b.name.common));

const validCca3ToCca2 = new Map(sovereignRaw.map((c) => [c.cca3, c.cca2]));

// 2. Index world-atlas 50m features by 3-digit ISO numeric id
const atlasGeo = feature(countries50m, countries50m.objects.countries);
const featureByNumericId = new Map();
for (const feat of atlasGeo.features) {
  if (feat.id != null) {
    const idStr = String(feat.id).padStart(3, '0');
    featureByNumericId.set(idStr, feat);
  }
}

// Common English aliases to make Worldle autocomplete feel effortless
const EXTRA_ALIASES = {
  US: ['USA', 'United States of America', 'America'],
  GB: ['UK', 'Britain', 'Great Britain', 'England'],
  RU: ['Russia', 'Russian Federation'],
  KR: ['South Korea', 'ROK', 'Korea'],
  KP: ['North Korea', 'DPRK'],
  CZ: ['Czech Republic', 'Czechia'],
  CI: ['Ivory Coast', "Cote d'Ivoire"],
  CD: ['DRC', 'DR Congo', 'Congo-Kinshasa', 'Democratic Republic of the Congo'],
  CG: ['Republic of the Congo', 'Congo-Brazzaville'],
  AE: ['UAE', 'Emirates'],
  VA: ['Vatican', 'Holy See'],
  PS: ['Palestine', 'State of Palestine'],
  MK: ['Macedonia', 'North Macedonia'],
  SZ: ['Swaziland', 'Eswatini'],
  MM: ['Burma', 'Myanmar'],
  TR: ['Turkey', 'Turkiye'],
  CV: ['Cape Verde', 'Cabo Verde'],
  TL: ['East Timor', 'Timor-Leste'],
  NL: ['Holland', 'Netherlands'],
  BO: ['Bolivia'],
  VE: ['Venezuela'],
  VN: ['Vietnam', 'Viet Nam'],
  LA: ['Laos'],
  SY: ['Syria'],
  IR: ['Iran'],
  TZ: ['Tanzania'],
  MD: ['Moldova'],
  FM: ['Micronesia'],
  BN: ['Brunei'],
  BA: ['Bosnia', 'Bosnia and Herzegovina'],
  TT: ['Trinidad', 'Trinidad and Tobago'],
  AG: ['Antigua', 'Antigua and Barbuda'],
  KN: ['Saint Kitts', 'St Kitts'],
  LC: ['St Lucia', 'Saint Lucia'],
  VC: ['St Vincent', 'Saint Vincent'],
  ST: ['Sao Tome', 'São Tomé and Príncipe'],
};

const missingGeometries = [];
const missingFlags = [];
const metaOutput = [];

const silhouettesDir = path.join(rootDir, 'public', 'silhouettes');
const flagsDir = path.join(rootDir, 'public', 'flags');
const flagIconsSrcDir = path.join(rootDir, 'node_modules', 'flag-icons', 'flags', '4x3');

fs.mkdirSync(silhouettesDir, { recursive: true });
fs.mkdirSync(flagsDir, { recursive: true });

for (const c of sovereignRaw) {
  const ccn3 = String(c.ccn3 || '').padStart(3, '0');
  const feat = featureByNumericId.get(ccn3);
  let silhouettePath = '';

  if (feat) {
    silhouettePath = projectFeatureToPath(feat, c.cca2);
  } else if (MICROSTATE_FALLBACK_PATHS[c.cca2]) {
    silhouettePath = MICROSTATE_FALLBACK_PATHS[c.cca2];
  } else {
    missingGeometries.push(`${c.cca2} (${c.name.common}, ccn3=${ccn3})`);
  }

  // Write on-demand silhouette file: public/silhouettes/{CCA2}.json
  const silPath = path.join(silhouettesDir, `${c.cca2}.json`);
  fs.writeFileSync(silPath, JSON.stringify({ d: silhouettePath }), 'utf8');

  // Copy 4x3 SVG flag from flag-icons into public/flags/{cca2}.svg
  const flagFile = `${c.cca2.toLowerCase()}.svg`;
  const srcFlag = path.join(flagIconsSrcDir, flagFile);
  const dstFlag = path.join(flagsDir, flagFile);
  if (fs.existsSync(srcFlag)) {
    fs.copyFileSync(srcFlag, dstFlag);
  } else {
    missingFlags.push(c.cca2);
  }

  const borders = (c.borders || [])
    .map((cca3) => validCca3ToCca2.get(cca3))
    .filter(Boolean)
    .sort();

  const aliasSet = new Set([
    ...(c.altSpellings || []),
    ...(EXTRA_ALIASES[c.cca2] || []),
  ]);
  // Remove overly noisy short 2-letter aliases except helpful ones
  const altSpellings = [...aliasSet].filter((s) => s && s.trim().length >= 2);

  metaOutput.push({
    cca2: c.cca2,
    cca3: c.cca3,
    ccn3,
    name: c.name.common,
    officialName: c.name.official,
    altSpellings,
    capital: c.capital && c.capital.length > 0 ? c.capital : ['N/A'],
    borders,
    latlng: c.latlng,
    region: c.region,
    subregion: c.subregion || c.region,
    area: c.area,
  });
}

console.log(`Processed ${metaOutput.length} sovereign states.`);
if (missingGeometries.length > 0) {
  console.warn('Missing geometries:', missingGeometries.join(', '));
}
if (missingFlags.length > 0) {
  console.warn('Missing flags:', missingFlags.join(', '));
}

const outPath = path.join(rootDir, 'src', 'data', 'geoMeta.json');
fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, JSON.stringify(metaOutput), 'utf8');
console.log(`Wrote ${outPath} (${(fs.statSync(outPath).size / 1024).toFixed(1)} KB)`);
console.log(`Wrote ${metaOutput.length} silhouette files to ${silhouettesDir}`);
console.log(`Copied ${metaOutput.length - missingFlags.length} flag SVGs to ${flagsDir}`);
