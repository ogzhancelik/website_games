import {
  getContinentLabel,
  getMessages,
  getSubregionLabel,
  type Locale,
} from '../../i18n';
import type { CellComparison, DirectionHint, Verdict } from '../types';
import {
  COUNTRY_CATEGORY_IDS,
  COUNTRY_MATCH_TOLERANCE,
  COUNTRY_NEAR_TOLERANCE,
} from './config';
import type {
  CountryCategoryDefinition,
  CountryCategoryId,
  CountryGuessRecord,
  CountryStats,
} from './types';

const NUMBER_LOCALES: Record<Locale, string> = {
  tr: 'tr-TR',
  en: 'en-US',
  es: 'es-ES',
};

function formatCompactDecimal(value: number, locale: Locale, maxDecimals = 2): string {
  return value.toLocaleString(NUMBER_LOCALES[locale], {
    maximumFractionDigits: maxDecimals,
    minimumFractionDigits: value < 10 ? 1 : 0,
  });
}

export function formatGdpPerCapita(value: number, locale: Locale = 'tr'): string {
  return `$${Math.round(value).toLocaleString(NUMBER_LOCALES[locale])}`;
}

export function formatPopulation(value: number, locale: Locale = 'tr'): string {
  if (value >= 1_000_000_000) {
    const unit = locale === 'tr' ? 'Mr' : locale === 'es' ? 'MM' : 'B';
    return `${formatCompactDecimal(value / 1_000_000_000, locale, 2)} ${unit}`;
  }
  if (value >= 1_000_000) {
    const unit = locale === 'tr' ? 'Mn' : 'M';
    return `${formatCompactDecimal(value / 1_000_000, locale, 1)} ${unit}`;
  }
  if (value >= 10_000) {
    const unit = locale === 'tr' ? 'B' : locale === 'es' ? 'mil' : 'K';
    return `${formatCompactDecimal(value / 1_000, locale, 0)} ${unit}`;
  }
  return Math.round(value).toLocaleString(NUMBER_LOCALES[locale]);
}

export function formatArea(value: number, locale: Locale = 'tr'): string {
  if (value >= 1_000_000) {
    const unit = locale === 'tr' ? 'Mn' : 'M';
    return `${formatCompactDecimal(value / 1_000_000, locale, 2)} ${unit} km²`;
  }
  if (value < 10) {
    return `${value.toLocaleString(NUMBER_LOCALES[locale], { maximumFractionDigits: 2 })} km²`;
  }
  return `${Math.round(value).toLocaleString(NUMBER_LOCALES[locale])} km²`;
}

export function compareNumericWithTolerance(
  categoryId: Exclude<CountryCategoryId, 'region'>,
  guessVal: number,
  targetVal: number,
  primaryText: string,
  isSameCountry: boolean,
  locale: Locale = 'tr',
): CellComparison {
  const m = getMessages(locale);
  const relDiff =
    targetVal === 0 ? (guessVal === 0 ? 0 : Infinity) : Math.abs(guessVal - targetVal) / targetVal;

  if (isSameCountry || relDiff <= COUNTRY_MATCH_TOLERANCE) {
    return {
      categoryId,
      verdict: 'match',
      primaryText,
      secondaryText:
        isSameCountry || guessVal === targetVal
          ? undefined
          : m.countryWordle.comparison.withinRange,
      direction: null,
    };
  }

  const direction: DirectionHint = targetVal > guessVal ? 'up' : 'down';
  const verdict: Verdict = relDiff <= COUNTRY_NEAR_TOLERANCE ? 'partial' : 'neutral';

  const secondaryText =
    verdict === 'partial'
      ? direction === 'up'
        ? m.countryWordle.comparison.closeHigher
        : m.countryWordle.comparison.closeLower
      : direction === 'up'
        ? m.comparison.higher
        : m.comparison.lower;

  return {
    categoryId,
    verdict,
    primaryText,
    secondaryText,
    direction,
  };
}

export function getCountryCategoryRegistry(
  locale: Locale = 'tr',
): Record<CountryCategoryId, CountryCategoryDefinition> {
  const m = getMessages(locale);

  return {
    region: {
      id: 'region',
      label: m.countryWordle.categories.region.label,
      description: m.countryWordle.categories.region.description,
      compare(guess, target, loc = locale) {
        const sameContinent = guess.continent === target.continent;
        const sameSubregion = sameContinent && guess.subregion === target.subregion;
        return {
          categoryId: 'region',
          verdict: sameSubregion ? 'match' : sameContinent ? 'partial' : 'miss',
          primaryText: getSubregionLabel(guess.subregion, loc),
          secondaryText: getContinentLabel(guess.continent, loc),
        };
      },
    },

    gdpPerCapita: {
      id: 'gdpPerCapita',
      label: m.countryWordle.categories.gdpPerCapita.label,
      description: m.countryWordle.categories.gdpPerCapita.description,
      compare(guess, target, loc = locale) {
        return compareNumericWithTolerance(
          'gdpPerCapita',
          guess.gdpPerCapita,
          target.gdpPerCapita,
          formatGdpPerCapita(guess.gdpPerCapita, loc),
          guess.code === target.code,
          loc,
        );
      },
    },

    population: {
      id: 'population',
      label: m.countryWordle.categories.population.label,
      description: m.countryWordle.categories.population.description,
      compare(guess, target, loc = locale) {
        return compareNumericWithTolerance(
          'population',
          guess.population,
          target.population,
          formatPopulation(guess.population, loc),
          guess.code === target.code,
          loc,
        );
      },
    },

    area: {
      id: 'area',
      label: m.countryWordle.categories.area.label,
      description: m.countryWordle.categories.area.description,
      compare(guess, target, loc = locale) {
        return compareNumericWithTolerance(
          'area',
          guess.area,
          target.area,
          formatArea(guess.area, loc),
          guess.code === target.code,
          loc,
        );
      },
    },
  };
}

export function getActiveCountryCategories(locale: Locale = 'tr'): CountryCategoryDefinition[] {
  const registry = getCountryCategoryRegistry(locale);
  return COUNTRY_CATEGORY_IDS.map((id) => registry[id]);
}

export function evaluateCountryGuess(
  guess: CountryStats,
  target: CountryStats,
  categories?: CountryCategoryDefinition[],
  locale: Locale = 'tr',
): CountryGuessRecord {
  const active = categories ?? getActiveCountryCategories(locale);
  const cells = active.map((cat) => cat.compare(guess, target, locale));
  return {
    country: guess,
    cells,
    isCorrectCountry: guess.code === target.code,
  };
}
