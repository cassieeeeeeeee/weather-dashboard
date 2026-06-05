import type { Unit } from './types';

/** "Tampa, Florida, United States" */
export function formatLocationName(loc: {
  name: string;
  admin1?: string;
  country: string;
}): string {
  return [loc.name, loc.admin1, loc.country].filter(Boolean).join(', ');
}

/** "Florida, United States" — region without the city name. */
export function formatRegion(loc: { admin1?: string; country: string }): string {
  return [loc.admin1, loc.country].filter(Boolean).join(', ');
}

/** Rounded temperature with a degree sign, e.g. "73°". */
export const tempLabel = (t: number): string => `${Math.round(t)}°`;

/** Unit letter for display, e.g. "F" or "C". */
export const unitSuffix = (u: Unit): string => (u === 'fahrenheit' ? 'F' : 'C');

/** Wind-speed unit matching the chosen temperature unit. */
export const windUnit = (u: Unit): string => (u === 'fahrenheit' ? 'mph' : 'km/h');
