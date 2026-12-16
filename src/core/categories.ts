import {
  formatLayoutsForLocale,
  getColorLabel,
  getContinentLabel,
  getMessages,
  getSubregionLabel,
  getSymbolLabel,
  translate,
  type Locale,
} from '../i18n';
import type { CellComparison, DirectionHint, Flag, Layout } from './types';

export interface CategoryDefinition {
  id: string;
  label: string;
  description: string;
  compare(guess: Flag, target: Flag, locale?: Locale): CellComparison;
}

const BAND_FAMILY = new Set<Layout>(['horizontal_bands', 'vertical_bands', 'diagonal']);
const CROSS_FAMILY = new Set<Layout>(['cross', 'saltire']);

function getLayoutFamily(layout: Layout): string {
  if (BAND_FAMILY.has(layout)) return 'bands';
  if (CROSS_FAMILY.has(layout)) return 'cross';
  return layout;
}

function getDirection(guessVal: number, targetVal: number): DirectionHint {
  if (targetVal > guessVal) return 'up';
  if (targetVal < guessVal) return 'down';
  return null;
}

export function getCategoryRegistry(locale: Locale = 'tr'): Record<string, CategoryDefinition> {
  const m = getMessages(locale);

  return {
    region: {
      id: 'region',
      label: m.categories.region.label,
      description: m.categories.region.description,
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

    colors: {
      id: 'colors',
      label: m.categories.colors.label,
      description: m.categories.colors.description,
      compare(guess, target, loc = locale) {
        const tSet = new Set(target.colors);
        const overlapCount = guess.colors.filter((c) => tSet.has(c)).length;
        const exact = guess.colors.length === tSet.size && overlapCount === tSet.size;

        return {
          categoryId: 'colors',
          verdict: exact ? 'match' : overlapCount > 0 ? 'partial' : 'miss',
          primaryText: guess.colors.map((c) => getColorLabel(c, loc)).join(', '),
          secondaryText:
            !exact && overlapCount > 0
              ? translate(loc, 'comparison.overlap', { count: overlapCount })
              : undefined,
          colorDots: guess.colors,
          overlapCount,
        };
      },
    },

    colorCount: {
      id: 'colorCount',
      label: m.categories.colorCount.label,
      description: m.categories.colorCount.description,
      compare(guess, target, loc = locale) {
        const g = guess.colors.length;
        const t = target.colors.length;
        const direction = getDirection(g, t);
        const cmp = getMessages(loc).comparison;

        return {
          categoryId: 'colorCount',
          verdict: g === t ? 'match' : 'neutral',
          primaryText: String(g),
          secondaryText:
            direction === 'up' ? cmp.higher : direction === 'down' ? cmp.lower : undefined,
          direction,
        };
      },
    },

    layout: {
      id: 'layout',
      label: m.categories.layout.label,
      description: m.categories.layout.description,
      compare(guess, target, loc = locale) {
        const gSet = new Set(guess.layouts);
        const tSet = new Set(target.layouts);
        const overlapCount = guess.layouts.filter((l) => tSet.has(l)).length;
        const exact = gSet.size === tSet.size && overlapCount === gSet.size;
        const cmp = getMessages(loc).comparison;

        const primaryText = formatLayoutsForLocale(guess.layouts, loc);

        if (exact) {
          return {
            categoryId: 'layout',
            verdict: 'match',
            primaryText,
            overlapCount,
          };
        }

        if (overlapCount > 0) {
          return {
            categoryId: 'layout',
            verdict: 'partial',
            primaryText,
            secondaryText: translate(loc, 'comparison.overlap', { count: overlapCount }),
            overlapCount,
          };
        }

        const gFamilies = new Set(guess.layouts.map(getLayoutFamily));
        const tFamilies = new Set(target.layouts.map(getLayoutFamily));
        const sharedBands = gFamilies.has('bands') && tFamilies.has('bands');
        const sharedCross = gFamilies.has('cross') && tFamilies.has('cross');

        if (sharedBands || sharedCross) {
          return {
            categoryId: 'layout',
            verdict: 'partial',
            primaryText,
            secondaryText: sharedBands ? cmp.differentBandDirection : cmp.differentCrossType,
            overlapCount: 0,
          };
        }

        return {
          categoryId: 'layout',
          verdict: 'miss',
          primaryText,
          overlapCount: 0,
        };
      },
    },

    symbols: {
      id: 'symbols',
      label: m.categories.symbols.label,
      description: m.categories.symbols.description,
      compare(guess, target, loc = locale) {
        const gSet = new Set(guess.symbols);
        const tSet = new Set(target.symbols);
        const cmp = getMessages(loc).comparison;

        if (gSet.size === 0 && tSet.size === 0) {
          return {
            categoryId: 'symbols',
            verdict: 'match',
            primaryText: cmp.none,
            secondaryText: cmp.noSymbols,
            overlapCount: 0,
          };
        }

        const display =
          guess.symbols.length === 0
            ? cmp.none
            : guess.symbols.map((s) => getSymbolLabel(s, loc)).join(', ');

        if (gSet.size === 0 || tSet.size === 0) {
          return {
            categoryId: 'symbols',
            verdict: 'miss',
            primaryText: display,
            overlapCount: 0,
          };
        }

        const overlapCount = guess.symbols.filter((s) => tSet.has(s)).length;
        const exact = gSet.size === tSet.size && overlapCount === tSet.size;

        if (exact) {
          return {
            categoryId: 'symbols',
            verdict: 'match',
            primaryText: display,
            overlapCount,
          };
        }

        if (overlapCount > 0) {
          return {
            categoryId: 'symbols',
            verdict: 'partial',
            primaryText: display,
            secondaryText: translate(loc, 'comparison.overlap', { count: overlapCount }),
            overlapCount,
          };
        }

        return {
          categoryId: 'symbols',
          verdict: 'miss',
          primaryText: display,
          overlapCount: 0,
        };
      },
    },

    symbolCount: {
      id: 'symbolCount',
      label: m.categories.symbolCount.label,
      description: m.categories.symbolCount.description,
      compare(guess, target, loc = locale) {
        const g = guess.symbolCount;
        const t = target.symbolCount;
        const direction = getDirection(g, t);
        const cmp = getMessages(loc).comparison;

        return {
          categoryId: 'symbolCount',
          verdict: g === t ? 'match' : 'neutral',
          primaryText: String(g),
          secondaryText:
            direction === 'up' ? cmp.higher : direction === 'down' ? cmp.lower : undefined,
          direction,
        };
      },
    },
  };
}

export const CATEGORY_REGISTRY: Record<string, CategoryDefinition> = getCategoryRegistry('tr');
