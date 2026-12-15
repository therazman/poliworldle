import type { CompassDirection } from '../types/polity';

const EARTH_RADIUS_KM = 6371;
const MAX_DISTANCE_KM = 20000;

function toRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

function toDeg(rad: number): number {
  return (rad * 180) / Math.PI;
}

/**
 * Great-circle Haversine distance in kilometers between two [lat, lng] coordinates.
 */
export function calculateDistanceKm(
  from: [number, number],
  to: [number, number],
): number {
  const [lat1, lon1] = from;
  const [lat2, lon2] = to;

  if (lat1 === lat2 && lon1 === lon2) return 0;

  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(EARTH_RADIUS_KM * c);
}

/**
 * Initial compass bearing in degrees [0, 360) from `from` to `to`.
 */
export function calculateBearing(
  from: [number, number],
  to: [number, number],
): number {
  const [lat1, lon1] = from.map(toRad);
  const [lat2, lon2] = to.map(toRad);
  const dLon = lon2 - lon1;

  const y = Math.sin(dLon) * Math.cos(lat2);
  const x =
    Math.cos(lat1) * Math.sin(lat2) -
    Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLon);

  const brng = (toDeg(Math.atan2(y, x)) + 360) % 360;
  return brng;
}

const DIRECTIONS: CompassDirection[] = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];

export function bearingToDirection(bearing: number): CompassDirection {
  const normalized = ((bearing % 360) + 360) % 360;
  const idx = Math.round(normalized / 45) % 8;
  return DIRECTIONS[idx];
}

export const DIRECTION_ARROWS: Record<CompassDirection, string> = {
  N: '⬆️',
  NE: '↗️',
  E: '➡️',
  SE: '↘️',
  S: '⬇️',
  SW: '↙️',
  W: '⬅️',
  NW: '↖️',
};

/**
 * Worldle proximity percentage (0..100) scaled against 20,000 km antipodal distance.
 */
export function calculateProximity(distanceKm: number): number {
  if (distanceKm <= 0) return 100;
  return Math.round(Math.max(0, Math.min(100, 100 * (1 - distanceKm / MAX_DISTANCE_KM))));
}

/**
 * Converts proximity percentage (0..100) into 5 Worldle-style squares.
 */
export function proximityToSquares(proximity: number): ('green' | 'yellow' | 'gray')[] {
  const greenCount = Math.floor(proximity / 20);
  const remainder = proximity % 20;
  const hasYellow = greenCount < 5 && remainder >= 10;
  const squares: ('green' | 'yellow' | 'gray')[] = [];
  for (let i = 0; i < 5; i++) {
    if (i < greenCount) squares.push('green');
    else if (i === greenCount && hasYellow) squares.push('yellow');
    else squares.push('gray');
  }
  return squares;
}

export function proximityToEmoji(proximity: number): string {
  return proximityToSquares(proximity)
    .map((s) => (s === 'green' ? '🟩' : s === 'yellow' ? '🟨' : '⬜'))
    .join('');
}

export function formatDistance(distanceKm: number, unit: 'km' | 'mi'): string {
  if (unit === 'mi') {
    const miles = Math.round(distanceKm * 0.621371);
    return `${miles.toLocaleString()} mi`;
  }
  return `${distanceKm.toLocaleString()} km`;
}
