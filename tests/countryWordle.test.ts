import { describe, expect, it } from 'vitest';
import {
  ALL_COUNTRIES,
  compareNumericWithTolerance,
  evaluateCountryGuess,
  formatArea,
  formatGdpPerCapita,
  formatPopulation,
  getCountryByCode,
} from '../src/core/countries';
import { ALL_FLAGS } from '../src/core/flags';

describe('Country Wordle (Game 3) dataset & comparison', () => {
  it('has complete positive numeric data for all 195 countries matching flags.json', () => {
    expect(ALL_COUNTRIES.length).toBe(195);
    const flagCodes = new Set(ALL_FLAGS.map((f) => f.code));
    for (const country of ALL_COUNTRIES) {
      expect(flagCodes.has(country.code)).toBe(true);
      expect(country.population).toBeGreaterThan(0);
      expect(country.area).toBeGreaterThan(0);
      expect(country.gdpPerCapita).toBeGreaterThan(0);
    }
  });

  it('applies 3-tier numeric tolerance (±15% green, ±35% yellow + arrow, >35% gray + arrow)', () => {
    // Exact / same country -> match, no arrow, no subtext
    const exact = compareNumericWithTolerance('population', 100, 100, '100', true, 'tr');
    expect(exact.verdict).toBe('match');
    expect(exact.direction).toBeNull();
    expect(exact.secondaryText).toBeUndefined();

    // Within 15% (different country) -> match, no arrow, withinRange label
    const within15 = compareNumericWithTolerance('population', 114, 100, '114', false, 'tr');
    expect(within15.verdict).toBe('match');
    expect(within15.direction).toBeNull();
    expect(within15.secondaryText).toBe('±%15 içi');

    // Between 15% and 35% (target higher) -> partial + up arrow
    const nearHigher = compareNumericWithTolerance('population', 75, 100, '75', false, 'en');
    expect(nearHigher.verdict).toBe('partial');
    expect(nearHigher.direction).toBe('up');
    expect(nearHigher.secondaryText).toBe('Close · Higher');

    // Between 15% and 35% (target lower) -> partial + down arrow
    const nearLower = compareNumericWithTolerance('population', 130, 100, '130', false, 'es');
    expect(nearLower.verdict).toBe('partial');
    expect(nearLower.direction).toBe('down');
    expect(nearLower.secondaryText).toBe('Cerca · Menor');

    // Over 35% -> neutral + direction arrow
    const farHigher = compareNumericWithTolerance('gdpPerCapita', 1000, 50000, '$1,000', false, 'en');
    expect(farHigher.verdict).toBe('neutral');
    expect(farHigher.direction).toBe('up');
    expect(farHigher.secondaryText).toBe('Target has more');
  });

  it('evaluates real countries across region, GDP/capita, population, and area', () => {
    const tr = getCountryByCode('tr')!;
    const de = getCountryByCode('de')!;

    // Same country -> all 4 green
    const selfEval = evaluateCountryGuess(tr, tr, undefined, 'tr');
    expect(selfEval.isCorrectCountry).toBe(true);
    expect(selfEval.cells.every((c) => c.verdict === 'match')).toBe(true);

    // Germany vs Turkey -> different continent (miss), population very close (~83.5M vs ~85.9M => within 15% => match!)
    const deVsTr = evaluateCountryGuess(de, tr, undefined, 'tr');
    expect(deVsTr.isCorrectCountry).toBe(false);
    expect(deVsTr.cells.find((c) => c.categoryId === 'region')?.verdict).toBe('miss');
    expect(deVsTr.cells.find((c) => c.categoryId === 'population')?.verdict).toBe('match');
    expect(deVsTr.cells.find((c) => c.categoryId === 'gdpPerCapita')?.direction).toBe('down');
    expect(deVsTr.cells.find((c) => c.categoryId === 'area')?.direction).toBe('up');
  });

  it('formats GDP per capita, population, and area cleanly across locales', () => {
    expect(formatGdpPerCapita(18599, 'en')).toBe('$18,599');
    expect(formatPopulation(1_463_865_525, 'en')).toContain('B');
    expect(formatPopulation(85_878_556, 'tr')).toContain('Mn');
    expect(formatArea(783_562, 'en')).toBe('783,562 km²');
    expect(formatArea(0.49, 'en')).toBe('0.49 km²');
  });
});
