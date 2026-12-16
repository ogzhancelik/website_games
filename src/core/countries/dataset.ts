import rawCountries from '../../../data/countries.json';
import { RandomLocalTargetProvider, type TargetProvider } from '../targetProvider';
import type { CountryStats } from './types';

export const ALL_COUNTRIES: CountryStats[] = rawCountries as CountryStats[];

export const COUNTRIES_BY_CODE: Record<string, CountryStats> = Object.fromEntries(
  ALL_COUNTRIES.map((c) => [c.code, c]),
);

export function getCountryByCode(code: string): CountryStats | undefined {
  return COUNTRIES_BY_CODE[code.toLowerCase()];
}

export function getCountryFlagUrl(code: string): string {
  return `/flags/${code.toLowerCase()}.svg`;
}

export const defaultCountryTargetProvider: TargetProvider<CountryStats> =
  new RandomLocalTargetProvider<CountryStats>();
