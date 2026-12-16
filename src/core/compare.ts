import type { Locale } from '../i18n';
import { getCategoryRegistry, type CategoryDefinition } from './categories';
import { ACTIVE_CATEGORY_IDS } from './config';
import type { Flag, GuessRecord } from './types';

export function getActiveCategories(locale: Locale = 'tr'): CategoryDefinition[] {
  const registry = getCategoryRegistry(locale);
  return ACTIVE_CATEGORY_IDS.map((id) => {
    const cat = registry[id];
    if (!cat) {
      throw new Error(`Unknown category id: ${id}`);
    }
    return cat;
  });
}

export function evaluateGuess(
  guess: Flag,
  target: Flag,
  categories?: CategoryDefinition[],
  locale: Locale = 'tr',
): GuessRecord {
  const activeCategories = categories ?? getActiveCategories(locale);
  const cells = activeCategories.map((cat) => cat.compare(guess, target, locale));
  const allAttributesMatch = cells.every((c) => c.verdict === 'match');
  return {
    flag: guess,
    cells,
    isCorrectCountry: guess.code === target.code,
    allAttributesMatch,
  };
}
