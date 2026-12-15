import { CATEGORY_REGISTRY, type CategoryDefinition } from './categories';
import { ACTIVE_CATEGORY_IDS } from './config';
import type { Flag, GuessRecord } from './types';

export function getActiveCategories(): CategoryDefinition[] {
  return ACTIVE_CATEGORY_IDS.map((id) => {
    const cat = CATEGORY_REGISTRY[id];
    if (!cat) {
      throw new Error(`Unknown category id: ${id}`);
    }
    return cat;
  });
}

export function evaluateGuess(
  guess: Flag,
  target: Flag,
  categories: CategoryDefinition[] = getActiveCategories(),
): GuessRecord {
  const cells = categories.map((cat) => cat.compare(guess, target));
  const allAttributesMatch = cells.every((c) => c.verdict === 'match');
  return {
    flag: guess,
    cells,
    isCorrectCountry: guess.code === target.code,
    allAttributesMatch,
  };
}
