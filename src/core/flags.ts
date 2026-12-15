import rawFlags from '../../data/flags.json';
import type { Flag } from './types';

export const ALL_FLAGS: Flag[] = rawFlags as Flag[];

export const FLAGS_BY_CODE: Record<string, Flag> = Object.fromEntries(
  ALL_FLAGS.map((f) => [f.code, f]),
);

export function getFlagByCode(code: string): Flag | undefined {
  return FLAGS_BY_CODE[code.toLowerCase()];
}
