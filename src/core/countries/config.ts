import type { CountryCategoryId } from './types';

export const COUNTRY_MAX_GUESSES = 6;

/** Within ±15% of target value → green (match) */
export const COUNTRY_MATCH_TOLERANCE = 0.15;

/** Within ±35% of target value → yellow (partial + direction arrow) */
export const COUNTRY_NEAR_TOLERANCE = 0.35;

export const COUNTRY_CATEGORY_IDS: readonly CountryCategoryId[] = [
  'region',
  'gdpPerCapita',
  'population',
  'area',
] as const;
