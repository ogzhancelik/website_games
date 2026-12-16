import { describe, expect, it } from 'vitest';
import { getCountryByCode } from '../src/core/countries/dataset';
import { clampRequestedDailyDate, computeDailyPuzzles } from '../src/core/daily';
import { findShortestPath } from '../src/core/flagChain';
import { ALL_FLAGS, getFlagByCode } from '../src/core/flags';
import { isSecretUnlockQuery } from '../src/core/gameMode';

describe('daily puzzles', () => {
  it('returns deterministic puzzles for the same date', () => {
    const a = computeDailyPuzzles('2026-12-16');
    const b = computeDailyPuzzles('2026-12-16');
    expect(a.wordleCode).toBe(b.wordleCode);
    expect(a.chainStartCode).toBe(b.chainStartCode);
    expect(a.chainTargetCode).toBe(b.chainTargetCode);
    expect(a.countryWordleCode).toBe(b.countryWordleCode);
  });

  it('produces valid flag, chain, and country codes across dates', () => {
    for (const date of ['2026-12-16', '2026-12-17', '2026-12-18']) {
      const daily = computeDailyPuzzles(date);
      expect(getFlagByCode(daily.wordleCode)).toBeDefined();
      expect(getCountryByCode(daily.countryWordleCode)).toBeDefined();
      expect(daily.chainStartCode).not.toBe(daily.chainTargetCode);
      const path = findShortestPath(ALL_FLAGS, daily.chainStartCode, daily.chainTargetCode);
      expect(path).not.toBeNull();
      expect((path ?? []).length).toBeGreaterThanOrEqual(3);
    }
  });

  it('serves local-midnight dates for Japan vs Turkey while clamping future clock tampering', () => {
    // 2026-12-16 15:00 UTC -> Japan (UTC+9) is 2026-12-17 00:00, Turkey (UTC+3) is 2026-12-16 18:00
    const serverNow = new Date('2026-12-16T15:00:00Z');
    expect(clampRequestedDailyDate('2026-12-17', serverNow)).toBe('2026-12-17');
    expect(clampRequestedDailyDate('2026-12-16', serverNow)).toBe('2026-12-16');
    // Clock set far into the future gets clamped to maxDate (at most tomorrow)
    expect(clampRequestedDailyDate('2026-12-25', serverNow)).toBe('2026-12-17');
    expect(clampRequestedDailyDate('2027-01-01', serverNow)).toBe('2026-12-17');
    // Clock set far into the past gets clamped to minDate
    expect(clampRequestedDailyDate('2026-01-01', serverNow)).toBe('2026-12-16');
  });
});

describe('secret endless unlock', () => {
  it('matches sonsuz case-insensitively with whitespace', () => {
    expect(isSecretUnlockQuery('sonsuz')).toBe(true);
    expect(isSecretUnlockQuery('  SONSUZ ')).toBe(true);
    expect(isSecretUnlockQuery('turkiye')).toBe(false);
    expect(isSecretUnlockQuery('sonsuzluk')).toBe(false);
  });
});
