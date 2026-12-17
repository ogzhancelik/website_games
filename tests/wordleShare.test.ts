import { describe, expect, it } from 'vitest';
import { evaluateGuess } from '../src/core/compare';
import { getFlagByCode } from '../src/core/flags';
import { buildWordleShareText, countryCodeToFlagEmoji } from '../src/games/wordle/share';
import { getCountryName } from '../src/i18n';

describe('Flagsle share text builder', () => {
  it('converts ISO alpha-2 country codes to flag emojis', () => {
    expect(countryCodeToFlagEmoji('tr')).toBe('🇹🇷');
    expect(countryCodeToFlagEmoji('ZA')).toBe('🇿🇦');
    expect(countryCodeToFlagEmoji('invalid')).toBe('');
  });

  it('formats a spoiler-free daily win without country names or flag emojis', () => {
    const target = getFlagByCode('za')!;
    const guess1 = evaluateGuess(getFlagByCode('de')!, target);
    const guess2 = evaluateGuess(target, target);

    const text = buildWordleShareText({
      guesses: [guess1, guess2],
      target,
      status: 'won',
      mode: 'daily',
      dailyDate: '2026-12-17',
      includeSpoilers: false,
      endlessLabel: 'Sonsuz',
      getCountryName: (code) => getCountryName(code, 'tr'),
    });

    const lines = text.split('\n');
    expect(lines[0]).toBe('Flagsle 2026-12-17 — 2/5');
    expect(lines[1]).not.toContain('Almanya');
    expect(lines[1]).not.toContain('🇩🇪');
    expect(lines[2]).toBe('🟩🟩🟩🟩🟩🟩');
    expect(lines[3]).toBe('');
    expect(lines[4]).toBe('https://flagsle.kybele.dev');
  });

  it('includes guessed flag emojis and country names when spoilers are enabled', () => {
    const target = getFlagByCode('za')!;
    const guess1 = evaluateGuess(getFlagByCode('de')!, target);
    const guess2 = evaluateGuess(target, target);

    const text = buildWordleShareText({
      guesses: [guess1, guess2],
      target,
      status: 'won',
      mode: 'daily',
      dailyDate: '2026-12-17',
      includeSpoilers: true,
      endlessLabel: 'Sonsuz',
      getCountryName: (code) => getCountryName(code, 'tr'),
    });

    const lines = text.split('\n');
    expect(lines[0]).toBe('Flagsle 2026-12-17 — 2/5');
    expect(lines[1]).toMatch(/^🇩🇪 \| .+ Almanya$/);
    expect(lines[2]).toBe('🇿🇦 | 🟩🟩🟩🟩🟩🟩 Güney Afrika');
    expect(lines[3]).toBe('');
    expect(lines[4]).toBe('https://flagsle.kybele.dev');
    expect(text).not.toContain('🎯');
  });

  it('shows X/5 and reveals target flag in spoiler mode on loss', () => {
    const target = getFlagByCode('jp')!;
    const guess1 = evaluateGuess(getFlagByCode('tr')!, target);

    const spoilerFree = buildWordleShareText({
      guesses: [guess1],
      target,
      status: 'lost',
      mode: 'endless',
      dailyDate: null,
      includeSpoilers: false,
      endlessLabel: 'Sonsuz',
      getCountryName: (code) => getCountryName(code, 'tr'),
    });
    expect(spoilerFree).toContain('Flagsle (Sonsuz) — X/5');
    expect(spoilerFree).not.toContain('Japonya');
    expect(spoilerFree).not.toContain('🇯🇵');

    const withSpoilers = buildWordleShareText({
      guesses: [guess1],
      target,
      status: 'lost',
      mode: 'endless',
      dailyDate: null,
      includeSpoilers: true,
      endlessLabel: 'Sonsuz',
      getCountryName: (code) => getCountryName(code, 'tr'),
    });
    expect(withSpoilers).toMatch(/🇹🇷 \| .+ Türkiye/);
    expect(withSpoilers).toContain('🎯 🇯🇵 Japonya');
  });

  it('uses ⬆️ and ⬇️ arrows for numeric count columns when higher or lower', () => {
    const target = getFlagByCode('za')!; // 6 colors, 0 symbols
    const guess = evaluateGuess(getFlagByCode('tr')!, target); // 2 colors (<6 => up), 2 symbols (>0 => down)

    const text = buildWordleShareText({
      guesses: [guess],
      target,
      status: 'lost',
      mode: 'daily',
      dailyDate: '2026-12-17',
      includeSpoilers: false,
      endlessLabel: 'Sonsuz',
      getCountryName: (code) => getCountryName(code, 'tr'),
    });

    const row = text.split('\n')[1];
    expect(row).toContain('⬆️');
    expect(row).toContain('⬇️');
    expect(row).not.toContain('⬜');
  });
});
