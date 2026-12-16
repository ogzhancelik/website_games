import { describe, expect, it } from 'vitest';
import { evaluateGuess } from '../src/core/compare';
import { ALL_FLAGS, getFlagByCode } from '../src/core/flags';
import { ALL_COLORS, ALL_LAYOUTS, ALL_SYMBOLS } from '../src/core/labels';
import { searchFlags } from '../src/core/search';
import { LOCALES, SUPPORTED_LOCALES, translate } from '../src/i18n';

function collectKeys(obj: Record<string, unknown>, prefix = ''): string[] {
  const keys: string[] = [];
  for (const [k, v] of Object.entries(obj)) {
    const full = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === 'object' && !Array.isArray(v)) {
      keys.push(...collectKeys(v as Record<string, unknown>, full));
    } else {
      keys.push(full);
    }
  }
  return keys.sort();
}

describe('i18n Locale JSON completeness & localization', () => {
  it('keeps identical key sets across tr, en, and es JSON files', () => {
    const trKeys = collectKeys(LOCALES.tr as unknown as Record<string, unknown>);
    const enKeys = collectKeys(LOCALES.en as unknown as Record<string, unknown>);
    const esKeys = collectKeys(LOCALES.es as unknown as Record<string, unknown>);

    expect(enKeys).toEqual(trKeys);
    expect(esKeys).toEqual(trKeys);
  });

  it('covers all 195 countries, colors, layouts, symbols, and subregions in every locale', () => {
    for (const locale of SUPPORTED_LOCALES) {
      const m = LOCALES[locale];
      for (const flag of ALL_FLAGS) {
        expect((m.countries as Record<string, string>)[flag.code]).toBeTruthy();
        expect((m.subregions as Record<string, string>)[flag.subregion]).toBeTruthy();
      }
      for (const c of ALL_COLORS) expect(m.colors[c]).toBeTruthy();
      for (const l of ALL_LAYOUTS) expect(m.layouts[l]).toBeTruthy();
      for (const s of ALL_SYMBOLS) expect(m.symbols[s]).toBeTruthy();
    }
  });

  it('evaluates guesses using the requested locale JSON', () => {
    const de = getFlagByCode('de')!;
    const bb = getFlagByCode('bb')!;

    const enEval = evaluateGuess(de, bb, undefined, 'en');
    expect(enEval.cells.find((c) => c.categoryId === 'colors')?.secondaryText).toBe('2 shared');
    expect(enEval.cells.find((c) => c.categoryId === 'region')?.primaryText).toBe('Western Europe');

    const esEval = evaluateGuess(de, bb, undefined, 'es');
    expect(esEval.cells.find((c) => c.categoryId === 'colors')?.secondaryText).toBe('2 en común');
    expect(esEval.cells.find((c) => c.categoryId === 'region')?.primaryText).toBe(
      'Europa Occidental',
    );
  });

  it('searches countries in Spanish, English, and Turkish', () => {
    expect(searchFlags(ALL_FLAGS, 'espana', new Set(), 5, 'es')[0].code).toBe('es');
    expect(searchFlags(ALL_FLAGS, 'alemania', new Set(), 5, 'es')[0].code).toBe('de');
    expect(searchFlags(ALL_FLAGS, 'germany', new Set(), 5, 'en')[0].code).toBe('de');
    expect(searchFlags(ALL_FLAGS, 'turkiye', new Set(), 5, 'tr')[0].code).toBe('tr');
  });

  it('interpolates parameters cleanly', () => {
    expect(translate('en', 'comparison.overlap', { count: 3 })).toBe('3 shared');
    expect(translate('es', 'comparison.overlap', { count: 3 })).toBe('3 en común');
    expect(translate('tr', 'comparison.overlap', { count: 3 })).toBe('3 ortak');
  });
});
