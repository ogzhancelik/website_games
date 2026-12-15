import { describe, expect, it } from 'vitest';
import { evaluateGuess } from '../src/core/compare';
import { ALL_FLAGS, getFlagByCode } from '../src/core/flags';

describe('195 Curated Flags Dataset Integrity', () => {
  it('contains all 195 sovereign flags with updated subregion and unified symbols', () => {
    expect(ALL_FLAGS.length).toBe(195);
    expect(getFlagByCode('tr')?.names.tr).toBe('Türkiye');
    expect(getFlagByCode('tr')?.subregion).toBe('Batı Asya ve Orta Doğu');
    expect(getFlagByCode('tr')?.symbols).toEqual(['crescent', 'star']);
    expect(getFlagByCode('bb')?.symbols).toEqual(['weapon']);
    expect(getFlagByCode('us')?.layouts).toEqual(['canton', 'horizontal_bands']);
    expect(getFlagByCode('gb')?.layouts).toEqual(['cross', 'saltire']);
    expect(ALL_FLAGS.every((f) => !f.subregion.includes('('))).toBe(true);
  });

  it('excludes coat_of_arms interior colors and symbols (Spain, Mexico)', () => {
    const es = getFlagByCode('es')!;
    expect(es.colors).toEqual(['red', 'yellow']);
    expect(es.symbols).toEqual(['coat_of_arms']);
    expect(es.symbolCount).toBe(1);

    const mx = getFlagByCode('mx')!;
    expect(mx.colors).toEqual(['green', 'white', 'red']);
    expect(mx.symbols).toEqual(['coat_of_arms']);
    expect(mx.symbolCount).toBe(1);
  });

  it('evaluates real dataset Barbados scenario end-to-end', () => {
    const bb = getFlagByCode('bb')!;
    const tr = getFlagByCode('tr')!;
    const de = getFlagByCode('de')!;
    const ro = getFlagByCode('ro')!;

    expect(evaluateGuess(tr, bb).cells.find((c) => c.categoryId === 'colors')?.verdict).toBe('miss');
    expect(evaluateGuess(tr, bb).cells.find((c) => c.categoryId === 'colorCount')?.verdict).toBe(
      'neutral',
    );

    const deEval = evaluateGuess(de, bb);
    expect(deEval.cells.find((c) => c.categoryId === 'colors')?.secondaryText).toBe('2 ortak');
    expect(deEval.cells.find((c) => c.categoryId === 'layout')?.verdict).toBe('partial');

    const roEval = evaluateGuess(ro, bb);
    expect(roEval.cells.find((c) => c.categoryId === 'colors')?.secondaryText).toBe('2 ortak');
    expect(roEval.cells.find((c) => c.categoryId === 'layout')?.verdict).toBe('match');
  });
});
