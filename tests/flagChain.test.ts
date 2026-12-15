import { describe, expect, it } from 'vitest';
import {
  canLinkFlags,
  findShortestPath,
  getSharedFeatures,
  pickStartAndTarget,
} from '../src/core/flagChain';
import { ALL_FLAGS } from '../src/core/flags';
import type { Flag } from '../src/core/types';

const turkiye: Flag = {
  code: 'tr',
  names: { tr: 'Türkiye', en: 'Turkey' },
  aliases: ['Turkiye'],
  continent: 'asia',
  subregion: 'Batı Asya ve Orta Doğu',
  colors: ['red', 'white'],
  layouts: ['plain'],
  symbols: ['crescent', 'star'],
  symbolCount: 2,
  image: '/flags/tr.svg',
  reviewed: true,
};

const onlyColorMatch: Flag = {
  code: 'c1',
  names: { tr: 'Sadece Renk Ortak', en: 'Color Only' },
  aliases: [],
  continent: 'asia',
  subregion: 'Batı Asya ve Orta Doğu',
  colors: ['red', 'white'],
  layouts: ['horizontal_bands'],
  symbols: [],
  symbolCount: 0,
  image: '/flags/id.svg',
  reviewed: true,
};

const colorAndSymbolMatch: Flag = {
  code: 'cs',
  names: { tr: 'Renk ve Sembol Ortak', en: 'Color And Symbol' },
  aliases: [],
  continent: 'africa',
  subregion: 'Kuzey Afrika',
  colors: ['red', 'green'],
  layouts: ['vertical_bands'],
  symbols: ['star'],
  symbolCount: 1,
  image: '/flags/dz.svg',
  reviewed: true,
};

const layoutAndColorMatch: Flag = {
  code: 'lc',
  names: { tr: 'Biçim ve Renk Ortak', en: 'Layout And Color' },
  aliases: [],
  continent: 'europe',
  subregion: 'Batı Avrupa',
  colors: ['green', 'yellow'],
  layouts: ['vertical_bands'],
  symbols: [],
  symbolCount: 0,
  image: '/flags/sn.svg',
  reviewed: true,
};

const finalTarget: Flag = {
  code: 'ft',
  names: { tr: 'Hedef', en: 'Target' },
  aliases: [],
  continent: 'south_america',
  subregion: 'Güney Amerika',
  colors: ['yellow', 'blue'],
  layouts: ['vertical_bands'],
  symbols: ['sun'],
  symbolCount: 1,
  image: '/flags/bb.svg',
  reviewed: true,
};

describe('Flag Chain Engine (Game 2 — 2-Category Rule)', () => {
  it('requires at least 2 distinct categories among colors, layouts, and symbols', () => {
    // Only colors match (even 2 colors!) -> NOT enough, matchedCategoryCount = 1
    const onlyColors = getSharedFeatures(turkiye, onlyColorMatch);
    expect(onlyColors.colors).toEqual(['red', 'white']);
    expect(onlyColors.matchedCategoryCount).toBe(1);
    expect(canLinkFlags(turkiye, onlyColorMatch)).toBe(false);

    // Color + Symbol match -> valid!
    const cs = getSharedFeatures(turkiye, colorAndSymbolMatch);
    expect(cs.colors).toEqual(['red']);
    expect(cs.symbols).toEqual(['star']);
    expect(cs.layouts).toEqual([]);
    expect(cs.matchedCategoryCount).toBe(2);
    expect(canLinkFlags(turkiye, colorAndSymbolMatch)).toBe(true);

    // Same flag cannot link to itself
    expect(canLinkFlags(turkiye, turkiye)).toBe(false);
  });

  it('finds 3-step shortest valid path via BFS', () => {
    const mini = [turkiye, onlyColorMatch, colorAndSymbolMatch, layoutAndColorMatch, finalTarget];
    const path = findShortestPath(mini, 'tr', 'ft');
    expect(path?.map((f) => f.code)).toEqual(['tr', 'cs', 'lc', 'ft']);
  });

  it('picks a 3-step pair from the real 195-flag dataset', () => {
    const pair = pickStartAndTarget(ALL_FLAGS);
    expect(pair.start.code).not.toBe(pair.target.code);
    expect(canLinkFlags(pair.start, pair.target)).toBe(false);
    // 3 steps = 4 flags in optimalPath (Start -> Bridge 1 -> Bridge 2 -> Target)
    expect(pair.optimalPath.length).toBeGreaterThanOrEqual(4);
    expect(pair.optimalPath[0].code).toBe(pair.start.code);
    expect(pair.optimalPath[pair.optimalPath.length - 1].code).toBe(pair.target.code);

    for (let i = 0; i < pair.optimalPath.length - 1; i++) {
      expect(canLinkFlags(pair.optimalPath[i], pair.optimalPath[i + 1])).toBe(true);
    }
  });
});
