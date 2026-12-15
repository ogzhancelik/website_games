import {
  COLOR_META,
  CONTINENT_LABELS,
  formatLayoutsDisplay,
  SYMBOL_LABELS,
} from './labels';
import type { CellComparison, DirectionHint, Flag, Layout } from './types';

export interface CategoryDefinition {
  id: string;
  label: string;
  description: string;
  compare(guess: Flag, target: Flag): CellComparison;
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

export const CATEGORY_REGISTRY: Record<string, CategoryDefinition> = {
  region: {
    id: 'region',
    label: 'Kıta / Bölge',
    description: 'Alt bölge aynıysa yeşil, sadece kıta aynıysa sarı, farklı kıtaysa kırmızı.',
    compare(guess, target) {
      const sameContinent = guess.continent === target.continent;
      const sameSubregion = sameContinent && guess.subregion === target.subregion;
      return {
        categoryId: 'region',
        verdict: sameSubregion ? 'match' : sameContinent ? 'partial' : 'miss',
        primaryText: guess.subregion,
        secondaryText: CONTINENT_LABELS[guess.continent],
      };
    },
  },

  colors: {
    id: 'colors',
    label: 'Renkler',
    description:
      'Arma dışındaki ana renkler birebir aynıysa yeşil, ortak renk varsa sarı ("X ortak"), hiç yoksa kırmızı.',
    compare(guess, target) {
      const tSet = new Set(target.colors);
      const overlapCount = guess.colors.filter((c) => tSet.has(c)).length;
      const exact = guess.colors.length === tSet.size && overlapCount === tSet.size;

      return {
        categoryId: 'colors',
        verdict: exact ? 'match' : overlapCount > 0 ? 'partial' : 'miss',
        primaryText: guess.colors.map((c) => COLOR_META[c].tr).join(', '),
        secondaryText: !exact && overlapCount > 0 ? `${overlapCount} ortak` : undefined,
        colorDots: guess.colors,
        overlapCount,
      };
    },
  },

  colorCount: {
    id: 'colorCount',
    label: 'Renk Sayısı',
    description: 'Eşitse yeşil, farklıysa gri. Ok hedef yönünü gösterir.',
    compare(guess, target) {
      const g = guess.colors.length;
      const t = target.colors.length;
      const direction = getDirection(g, t);

      return {
        categoryId: 'colorCount',
        verdict: g === t ? 'match' : 'neutral',
        primaryText: String(g),
        secondaryText:
          direction === 'up' ? 'Hedefte fazla' : direction === 'down' ? 'Hedefte az' : undefined,
        direction,
      };
    },
  },

  layout: {
    id: 'layout',
    label: 'Biçim',
    description:
      'Biçim kümeleri birebir aynıysa yeşil; ortak biçim varsa ("X ortak") veya aynı ailede (şeritler / haçlar) ise sarı.',
    compare(guess, target) {
      const gSet = new Set(guess.layouts);
      const tSet = new Set(target.layouts);
      const overlapCount = guess.layouts.filter((l) => tSet.has(l)).length;
      const exact = gSet.size === tSet.size && overlapCount === gSet.size;

      const primaryText = formatLayoutsDisplay(guess.layouts);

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
          secondaryText: `${overlapCount} ortak`,
          overlapCount,
        };
      }

      // No direct overlap: check if guess & target share a layout family (bands or cross)
      const gFamilies = new Set(guess.layouts.map(getLayoutFamily));
      const tFamilies = new Set(target.layouts.map(getLayoutFamily));
      const sharedBands = gFamilies.has('bands') && tFamilies.has('bands');
      const sharedCross = gFamilies.has('cross') && tFamilies.has('cross');

      if (sharedBands || sharedCross) {
        return {
          categoryId: 'layout',
          verdict: 'partial',
          primaryText,
          secondaryText: sharedBands ? 'Şerit yönü farklı' : 'Haç türü farklı',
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
    label: 'Sembol',
    description:
      'Arma tek sembol sayılır. Kümeler aynıysa (veya ikisi de sembolsüzse) yeşil, ortak sembol varsa sarı ("X ortak"), yoksa kırmızı.',
    compare(guess, target) {
      const gSet = new Set(guess.symbols);
      const tSet = new Set(target.symbols);

      if (gSet.size === 0 && tSet.size === 0) {
        return {
          categoryId: 'symbols',
          verdict: 'match',
          primaryText: 'Yok',
          secondaryText: 'Sembolsüz',
          overlapCount: 0,
        };
      }

      const display =
        guess.symbols.length === 0
          ? 'Yok'
          : guess.symbols.map((s) => SYMBOL_LABELS[s]).join(', ');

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
          secondaryText: `${overlapCount} ortak`,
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
    label: 'Sembol Sayısı',
    description: 'Görseldeki bağımsız sembol adedi (arma = 1). Eşitse yeşil, farklıysa gri.',
    compare(guess, target) {
      const g = guess.symbolCount;
      const t = target.symbolCount;
      const direction = getDirection(g, t);

      return {
        categoryId: 'symbolCount',
        verdict: g === t ? 'match' : 'neutral',
        primaryText: String(g),
        secondaryText:
          direction === 'up' ? 'Hedefte fazla' : direction === 'down' ? 'Hedefte az' : undefined,
        direction,
      };
    },
  },
};
