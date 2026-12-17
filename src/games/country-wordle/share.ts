import { COUNTRY_MAX_GUESSES, type CountryGuessRecord, type CountryStats } from '../../core/countries';
import type { GameMode } from '../../core/gameMode';
import {
  countryCodeToFlagEmoji,
  DEFAULT_SHARE_URL,
  getPublicShareUrl,
} from '../../core/share';
import type { CellComparison } from '../../core/types';
import type { CountryGameStatus } from './store';

export const DEFAULT_COUNTRY_SHARE_URL = `${DEFAULT_SHARE_URL}/country-guesser`;

function countryCellToEmoji(cell: CellComparison): string {
  if (cell.verdict === 'match') return '🟩';
  if (cell.verdict === 'partial') {
    if (cell.direction === 'up') return '⬆️';
    if (cell.direction === 'down') return '⬇️';
    return '🟨';
  }
  if (cell.verdict === 'neutral') {
    if (cell.direction === 'up') return '⏫';
    if (cell.direction === 'down') return '⏬';
    return '⬜';
  }
  return '🟥';
}

export interface BuildCountryWordleShareTextOptions {
  guesses: CountryGuessRecord[];
  target: CountryStats;
  status: Exclude<CountryGameStatus, 'playing'>;
  mode: GameMode;
  dailyDate: string | null;
  includeSpoilers: boolean;
  gameTitle: string;
  endlessLabel: string;
  getCountryName: (code: string) => string;
  shareUrl?: string | null;
}

export function buildCountryWordleShareText({
  guesses,
  target,
  status,
  mode,
  dailyDate,
  includeSpoilers,
  gameTitle,
  endlessLabel,
  getCountryName,
  shareUrl,
}: BuildCountryWordleShareTextOptions): string {
  const won = status === 'won';
  const score = won ? `${guesses.length}/${COUNTRY_MAX_GUESSES}` : `X/${COUNTRY_MAX_GUESSES}`;
  const headerTag = mode === 'daily' && dailyDate ? dailyDate : `(${endlessLabel})`;
  const header = `Flagsle — ${gameTitle} ${headerTag} — ${score}`;

  const rows = guesses.map((record) => {
    const grid = record.cells.map(countryCellToEmoji).join('');
    if (!includeSpoilers) return grid;

    const flagEmoji = countryCodeToFlagEmoji(record.country.code);
    const name = getCountryName(record.country.code);
    return flagEmoji ? `${flagEmoji} | ${grid} ${name}` : `${grid} ${name}`;
  });

  if (includeSpoilers && !won) {
    const targetEmoji = countryCodeToFlagEmoji(target.code);
    const targetName = getCountryName(target.code);
    rows.push(targetEmoji ? `🎯 ${targetEmoji} ${targetName}` : `🎯 ${targetName}`);
  }

  let text = [header, ...rows].join('\n');

  const resolvedUrl = shareUrl === undefined ? DEFAULT_COUNTRY_SHARE_URL : shareUrl;
  const trimmedUrl = resolvedUrl?.trim();
  if (trimmedUrl) {
    text += `\n\n${trimmedUrl}`;
  }

  return text;
}

export function getCountryWordleShareUrl(): string {
  return getPublicShareUrl('/country-guesser');
}
