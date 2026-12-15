import { describe, expect, it } from 'vitest';
import { evaluateGuess } from '../src/core/compare';
import { deriveHints } from '../src/core/hints';
import { searchFlags } from '../src/core/search';
import type { Flag } from '../src/core/types';

const barbados: Flag = {
  code: 'bb',
  names: { tr: 'Barbados', en: 'Barbados' },
  aliases: [],
  continent: 'north_america',
  subregion: 'Karayipler',
  colors: ['blue', 'yellow', 'black'],
  layouts: ['vertical_bands'],
  symbols: ['weapon'],
  symbolCount: 1,
  image: '/flags/bb.svg',
  reviewed: true,
};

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

const almanya: Flag = {
  code: 'de',
  names: { tr: 'Almanya', en: 'Germany' },
  aliases: [],
  continent: 'europe',
  subregion: 'Batı Avrupa',
  colors: ['black', 'red', 'yellow'],
  layouts: ['horizontal_bands'],
  symbols: [],
  symbolCount: 0,
  image: '/flags/de.svg',
  reviewed: true,
};

const romanya: Flag = {
  code: 'ro',
  names: { tr: 'Romanya', en: 'Romania' },
  aliases: [],
  continent: 'europe',
  subregion: 'Doğu Avrupa',
  colors: ['blue', 'yellow', 'red'],
  layouts: ['vertical_bands'],
  symbols: [],
  symbolCount: 0,
  image: '/flags/ro.svg',
  reviewed: true,
};

const abd: Flag = {
  code: 'us',
  names: { tr: 'Amerika Birleşik Devletleri', en: 'United States' },
  aliases: ['ABD'],
  continent: 'north_america',
  subregion: 'Kuzey Amerika',
  colors: ['red', 'white', 'blue'],
  layouts: ['canton', 'horizontal_bands'],
  symbols: ['star'],
  symbolCount: 50,
  image: '/flags/us.svg',
  reviewed: true,
};

describe('Flag Wordle Comparison Engine (Multi-Layout)', () => {
  it('evaluates Barbados scenario with gray numeric misses and "2 ortak"', () => {
    const g1 = evaluateGuess(turkiye, barbados);
    expect(g1.cells.find((c) => c.categoryId === 'colors')?.verdict).toBe('miss');
    expect(g1.cells.find((c) => c.categoryId === 'colors')?.secondaryText).toBeUndefined();
    expect(g1.cells.find((c) => c.categoryId === 'colorCount')?.verdict).toBe('neutral');

    const g2 = evaluateGuess(almanya, barbados);
    expect(g2.cells.find((c) => c.categoryId === 'colors')?.secondaryText).toBe('2 ortak');
    expect(g2.cells.find((c) => c.categoryId === 'colorCount')?.verdict).toBe('match');
    expect(g2.cells.find((c) => c.categoryId === 'colorCount')?.secondaryText).toBeUndefined();
    expect(g2.cells.find((c) => c.categoryId === 'layout')?.verdict).toBe('partial');

    const g3 = evaluateGuess(romanya, barbados);
    expect(g3.cells.find((c) => c.categoryId === 'layout')?.verdict).toBe('match');
    expect(g3.cells.find((c) => c.categoryId === 'layout')?.secondaryText).toBeUndefined();
  });

  it('gives partial ("1 ortak") when multi-layout sets intersect without exact match', () => {
    const res = evaluateGuess(almanya, abd);
    const layoutCell = res.cells.find((c) => c.categoryId === 'layout');
    expect(layoutCell?.verdict).toBe('partial');
    expect(layoutCell?.secondaryText).toBe('1 ortak');
    expect(layoutCell?.overlapCount).toBe(1);

    const res2 = evaluateGuess(abd, almanya);
    expect(res2.cells.find((c) => c.categoryId === 'layout')?.verdict).toBe('partial');
    expect(res2.cells.find((c) => c.categoryId === 'layout')?.secondaryText).toBe('1 ortak');
  });

  it('derives yellow/confirmed/eliminated hints cleanly for multi-layout flags', () => {
    // Guess Almanya (horizontal_bands) vs ABD (canton + horizontal_bands) -> overlap=1 out of 1 -> confirmed!
    const g1 = evaluateGuess(almanya, abd);
    const hints1 = deriveHints([g1]);
    expect(hints1.layouts.horizontal_bands).toBe('confirmed');

    // Guess ABD (canton + horizontal_bands) vs Almanya (horizontal_bands) -> overlap=1 out of 2 -> both possible!
    const g2 = evaluateGuess(abd, almanya);
    const hints2 = deriveHints([g2]);
    expect(hints2.layouts.canton).toBe('possible');
    expect(hints2.layouts.horizontal_bands).toBe('possible');
  });

  it('normalizes Turkish characters in country search', () => {
    const list = [barbados, turkiye, almanya, romanya, abd];
    expect(searchFlags(list, 'turkiye', new Set())[0].code).toBe('tr');
    expect(searchFlags(list, 'abd', new Set())[0].code).toBe('us');
  });
});
