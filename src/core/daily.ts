import { ALL_COUNTRIES } from './countries/dataset';
import { canLinkFlags, findShortestPath } from './flagChain';
import { ALL_FLAGS } from './flags';
import type { Flag } from './types';

export interface DailyPuzzlePayload {
  date: string;
  nextResetAt: string;
  wordleCode: string;
  chainStartCode: string;
  chainTargetCode: string;
  countryWordleCode: string;
}

export interface DailyOverride {
  wordleCode?: string;
  chainStartCode?: string;
  chainTargetCode?: string;
  countryWordleCode?: string;
}

/**
 * Manual per-date overrides (YYYY-MM-DD). Takes precedence over the seeded generator.
 */
export const MANUAL_DAILY_OVERRIDES: Record<string, DailyOverride> = {
  '2026-12-16': {
    wordleCode: 'za', // South Africa
  },
};

const DATE_KEY_RE = /^\d{4}-\d{2}-\d{2}$/;
const MIN_TZ_OFFSET_MS = -12 * 60 * 60 * 1000; // UTC-12 (Baker Island)
const MAX_TZ_OFFSET_MS = 14 * 60 * 60 * 1000; // UTC+14 (Line Islands / Kiritimati)

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

function formatUtcDateKey(date: Date): string {
  return `${date.getUTCFullYear()}-${pad2(date.getUTCMonth() + 1)}-${pad2(date.getUTCDate())}`;
}

/**
 * Returns YYYY-MM-DD in the device's local timezone.
 */
export function getLocalDateKey(now: Date = new Date()): string {
  return `${now.getFullYear()}-${pad2(now.getMonth() + 1)}-${pad2(now.getDate())}`;
}

/**
 * Returns the ISO timestamp for the next local 00:00:00 on the device.
 */
export function getNextLocalMidnightIso(now: Date = new Date()): string {
  return new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 0, 0).toISOString();
}

/**
 * Computes the earliest and latest calendar dates currently active anywhere on Earth
 * (from UTC-12 to UTC+14) based on the authoritative server UTC clock.
 */
export function getAllowedDailyDateWindow(now: Date = new Date()): {
  minDate: string;
  maxDate: string;
  utcDate: string;
} {
  return {
    minDate: formatUtcDateKey(new Date(now.getTime() + MIN_TZ_OFFSET_MS)),
    maxDate: formatUtcDateKey(new Date(now.getTime() + MAX_TZ_OFFSET_MS)),
    utcDate: formatUtcDateKey(now),
  };
}

/**
 * Clamps a client-requested local date to the real-world timezone window [minDate, maxDate].
 * Prevents clock-tampering cheats from peeking more than 1 day ahead (or arbitrarily far back).
 */
export function clampRequestedDailyDate(
  requestedDate: string | null | undefined,
  now: Date = new Date(),
): string {
  const { minDate, maxDate, utcDate } = getAllowedDailyDateWindow(now);
  if (!requestedDate || !DATE_KEY_RE.test(requestedDate)) {
    return utcDate;
  }
  if (requestedDate < minDate) return minDate;
  if (requestedDate > maxDate) return maxDate;
  return requestedDate;
}

function hashString(input: string): number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function seededShuffle<T>(items: readonly T[], rng: () => number): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function pickDeterministicChainPair(flags: Flag[], rng: () => number): {
  startCode: string;
  targetCode: string;
} {
  const shuffledStarts = seededShuffle(flags, rng);

  for (const minSteps of [3, 2]) {
    for (const start of shuffledStarts) {
      const dist = new Map<string, number>([[start.code, 0]]);
      const queue: Flag[] = [start];

      while (queue.length > 0) {
        const current = queue.shift()!;
        const currentDist = dist.get(current.code)!;

        for (const candidate of flags) {
          if (dist.has(candidate.code)) continue;
          if (!canLinkFlags(current, candidate)) continue;
          dist.set(candidate.code, currentDist + 1);
          queue.push(candidate);
        }
      }

      const candidates = flags.filter((f) => {
        const d = dist.get(f.code);
        return d !== undefined && d >= minSteps;
      });

      if (candidates.length > 0) {
        const target = candidates[Math.floor(rng() * candidates.length)];
        const path = findShortestPath(flags, start.code, target.code);
        if (path && path.length >= minSteps + 1) {
          return { startCode: start.code, targetCode: target.code };
        }
      }
    }
  }

  return {
    startCode: flags[0].code,
    targetCode: flags[Math.min(1, flags.length - 1)].code,
  };
}

export function computeDailyPuzzles(
  dateKey: string = getLocalDateKey(),
  now: Date = new Date(),
): DailyPuzzlePayload {
  const wordleRng = mulberry32(hashString(`flagsle:wordle:${dateKey}`));
  const countryRng = mulberry32(hashString(`flagsle:country:${dateKey}`));
  const chainRng = mulberry32(hashString(`flagsle:chain:${dateKey}`));

  const wordleFlag = ALL_FLAGS[Math.floor(wordleRng() * ALL_FLAGS.length)];

  let country = ALL_COUNTRIES[Math.floor(countryRng() * ALL_COUNTRIES.length)];
  if (country.code === wordleFlag.code && ALL_COUNTRIES.length > 1) {
    const nextIdx =
      (ALL_COUNTRIES.findIndex((c) => c.code === country.code) + 1) % ALL_COUNTRIES.length;
    country = ALL_COUNTRIES[nextIdx];
  }

  const chainPair = pickDeterministicChainPair(ALL_FLAGS, chainRng);
  const manual = MANUAL_DAILY_OVERRIDES[dateKey];

  return {
    date: dateKey,
    nextResetAt: getNextLocalMidnightIso(now),
    wordleCode: manual?.wordleCode ?? wordleFlag.code,
    chainStartCode: manual?.chainStartCode ?? chainPair.startCode,
    chainTargetCode: manual?.chainTargetCode ?? chainPair.targetCode,
    countryWordleCode: manual?.countryWordleCode ?? country.code,
  };
}
