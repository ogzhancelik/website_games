import { describe, expect, it } from 'vitest';
import { evaluateCountryGuess, getCountryByCode } from '../src/core/countries';
import { getSharedFeatures } from '../src/core/flagChain';
import { getFlagByCode } from '../src/core/flags';
import { buildCountryWordleShareText } from '../src/games/country-wordle/share';
import { buildChainShareText } from '../src/games/game2/share';
import { getCountryName } from '../src/i18n';

describe('Flag Chain share text builder', () => {
  it('formats a spoiler-free daily optimal win with star and link emojis', () => {
    const start = getFlagByCode('tr')!;
    const bridge = getFlagByCode('pk')!;
    const target = getFlagByCode('jp')!;

    const text = buildChainShareText({
      start,
      target,
      steps: [
        { flag: bridge, sharedWithPrevious: getSharedFeatures(start, bridge) },
        {
          flag: target,
          sharedWithPrevious: getSharedFeatures(bridge, target),
          autoCompleted: true,
        },
      ],
      optimalPath: [start, bridge, target],
      status: 'won',
      mode: 'daily',
      dailyDate: '2026-12-17',
      includeSpoilers: false,
      gameTitle: 'Bayrak Zinciri',
      endlessLabel: 'Sonsuz',
      movesLabel: '1 hamle',
      getCountryName: (code) => getCountryName(code, 'tr'),
    });

    const lines = text.split('\n');
    expect(lines[0]).toBe('Flagsle — Bayrak Zinciri 2026-12-17 — 1 hamle ⭐');
    expect(lines[1]).toBe('🇹🇷 ➡️ 🔗 ➡️ 🇯🇵');
    expect(lines[2]).toBe('');
    expect(lines[3]).toBe('https://flagsle.kybele.dev/flag-chain');
    expect(text).not.toContain('Pakistan');
  });

  it('includes full chain with country names when spoilers are enabled', () => {
    const start = getFlagByCode('tr')!;
    const bridge = getFlagByCode('pk')!;
    const target = getFlagByCode('jp')!;

    const text = buildChainShareText({
      start,
      target,
      steps: [
        { flag: bridge, sharedWithPrevious: getSharedFeatures(start, bridge) },
        {
          flag: target,
          sharedWithPrevious: getSharedFeatures(bridge, target),
          autoCompleted: true,
        },
      ],
      optimalPath: [start, bridge, target],
      status: 'won',
      mode: 'daily',
      dailyDate: '2026-12-17',
      includeSpoilers: true,
      gameTitle: 'Bayrak Zinciri',
      endlessLabel: 'Sonsuz',
      movesLabel: '1 hamle',
      getCountryName: (code) => getCountryName(code, 'tr'),
    });

    expect(text).toContain('🚩 🇹🇷 Türkiye');
    expect(text).toContain('🔗 🇵🇰 Pakistan');
    expect(text).toContain('🏁 🇯🇵 Japonya');
  });

  it('formats gave_up state cleanly in both modes', () => {
    const start = getFlagByCode('tr')!;
    const target = getFlagByCode('jp')!;

    const spoilerFree = buildChainShareText({
      start,
      target,
      steps: [],
      optimalPath: [start, getFlagByCode('pk')!, getFlagByCode('bd')!, target],
      status: 'gave_up',
      mode: 'endless',
      dailyDate: null,
      includeSpoilers: false,
      gameTitle: 'Flag Chain',
      endlessLabel: 'Endless',
      movesLabel: '0 moves',
      getCountryName: (code) => getCountryName(code, 'en'),
    });

    expect(spoilerFree).toContain('Flagsle — Flag Chain (Endless) — X');
    expect(spoilerFree).not.toContain('Shortest');
    expect(spoilerFree).toContain('🇹🇷 ➡️ ❌ ➡️ 🇯🇵');
  });
});

describe('Country Wordle share text builder', () => {
  it('formats spoiler-free and spoiler-enabled daily wins', () => {
    const target = getCountryByCode('jp')!;
    const guess1 = evaluateCountryGuess(getCountryByCode('tr')!, target);
    const guess2 = evaluateCountryGuess(target, target);

    const spoilerFree = buildCountryWordleShareText({
      guesses: [guess1, guess2],
      target,
      status: 'won',
      mode: 'daily',
      dailyDate: '2026-12-17',
      includeSpoilers: false,
      gameTitle: 'Ülke Bulma',
      endlessLabel: 'Sonsuz',
      getCountryName: (code) => getCountryName(code, 'tr'),
    });

    const lines = spoilerFree.split('\n');
    expect(lines[0]).toBe('Flagsle — Ülke Bulma 2026-12-17 — 2/6');
    expect(lines[1]).not.toContain('Türkiye');
    expect(lines[1]).not.toContain('🇹🇷');
    expect(lines[2]).toBe('🟩🟩🟩🟩');
    expect(lines[3]).toBe('');
    expect(lines[4]).toBe('https://flagsle.kybele.dev/country-guesser');

    const withSpoilers = buildCountryWordleShareText({
      guesses: [guess1, guess2],
      target,
      status: 'won',
      mode: 'daily',
      dailyDate: '2026-12-17',
      includeSpoilers: true,
      gameTitle: 'Ülke Bulma',
      endlessLabel: 'Sonsuz',
      getCountryName: (code) => getCountryName(code, 'tr'),
    });

    expect(withSpoilers).toMatch(/🇹🇷 \| .+ Türkiye/);
    expect(withSpoilers).toContain('🇯🇵 | 🟩🟩🟩🟩 Japonya');
    expect(withSpoilers).not.toContain('🎯');
  });

  it('reveals target country in spoiler mode on loss', () => {
    const target = getCountryByCode('de')!;
    const guess1 = evaluateCountryGuess(getCountryByCode('br')!, target);

    const withSpoilers = buildCountryWordleShareText({
      guesses: [guess1],
      target,
      status: 'lost',
      mode: 'endless',
      dailyDate: null,
      includeSpoilers: true,
      gameTitle: 'Country Guesser',
      endlessLabel: 'Endless',
      getCountryName: (code) => getCountryName(code, 'en'),
    });

    expect(withSpoilers).toContain('Flagsle — Country Guesser (Endless) — X/6');
    expect(withSpoilers).toContain('🎯 🇩🇪 Germany');
  });

  it('uses ⏫/⏬ for gray (far) arrows and ⬆️/⬇️ for yellow (close) arrows', () => {
    const target = getCountryByCode('de')!;
    const mockGuess = {
      country: getCountryByCode('tr')!,
      isCorrectCountry: false,
      cells: [
        { categoryId: 'region', verdict: 'partial' as const, primaryText: 'x' },
        { categoryId: 'gdpPerCapita', verdict: 'neutral' as const, primaryText: 'x', direction: 'up' as const },
        { categoryId: 'population', verdict: 'partial' as const, primaryText: 'x', direction: 'down' as const },
        { categoryId: 'area', verdict: 'neutral' as const, primaryText: 'x', direction: 'down' as const },
      ],
    };
    const mockGuess2 = {
      country: getCountryByCode('fr')!,
      isCorrectCountry: false,
      cells: [
        { categoryId: 'region', verdict: 'miss' as const, primaryText: 'x' },
        { categoryId: 'gdpPerCapita', verdict: 'partial' as const, primaryText: 'x', direction: 'up' as const },
        { categoryId: 'population', verdict: 'match' as const, primaryText: 'x', direction: null },
        { categoryId: 'area', verdict: 'match' as const, primaryText: 'x', direction: null },
      ],
    };

    const text = buildCountryWordleShareText({
      guesses: [mockGuess, mockGuess2],
      target,
      status: 'lost',
      mode: 'daily',
      dailyDate: '2026-12-17',
      includeSpoilers: false,
      gameTitle: 'Ülke Bulma',
      endlessLabel: 'Sonsuz',
      getCountryName: (code) => getCountryName(code, 'tr'),
    });

    const lines = text.split('\n');
    expect(lines[1]).toBe('🟨⏫⬇️⏬');
    expect(lines[2]).toBe('🟥⬆️🟩🟩');
  });
});
