import type { CellComparison, Continent } from '../types';

export interface CountryStats {
  code: string; // ISO 3166-1 alpha-2 lowercase
  names: {
    tr: string;
    en: string;
  };
  aliases: string[];
  continent: Continent;
  subregion: string;
  population: number;
  area: number; // km²
  gdpPerCapita: number; // USD nominal
}

export type CountryCategoryId = 'region' | 'gdpPerCapita' | 'population' | 'area';

export interface CountryCategoryDefinition {
  id: CountryCategoryId;
  label: string;
  description: string;
  compare(guess: CountryStats, target: CountryStats, locale?: 'tr' | 'en' | 'es'): CellComparison;
}

export interface CountryGuessRecord {
  country: CountryStats;
  cells: CellComparison[];
  isCorrectCountry: boolean;
}
