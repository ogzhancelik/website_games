import { MAX_GUESSES } from '../../core/config';
import type { GameMode } from '../../core/gameMode';
import {
  cellToEmoji,
  copyTextToClipboard,
  countryCodeToFlagEmoji,
  DEFAULT_SHARE_URL,
  getPublicShareUrl,
} from '../../core/share';
import type { Flag, GuessRecord } from '../../core/types';
import type { GameStatus } from './store';

export { copyTextToClipboard, countryCodeToFlagEmoji, DEFAULT_SHARE_URL, getPublicShareUrl };

export interface BuildWordleShareTextOptions {
  guesses: GuessRecord[];
  target: Flag;
  status: Exclude<GameStatus, 'playing'>;
  mode: GameMode;
  dailyDate: string | null;
  includeSpoilers: boolean;
  endlessLabel: string;
  getCountryName: (code: string) => string;
  shareUrl?: string | null;
}

export function buildWordleShareText({
  guesses,
  target,
  status,
  mode,
  dailyDate,
  includeSpoilers,
  endlessLabel,
  getCountryName,
  shareUrl,
}: BuildWordleShareTextOptions): string {
  const won = status === 'won';
  const score = won ? `${guesses.length}/${MAX_GUESSES}` : `X/${MAX_GUESSES}`;
  const headerTag = mode === 'daily' && dailyDate ? dailyDate : `(${endlessLabel})`;
  const header = `Flagsle ${headerTag} — ${score}`;

  const rows = guesses.map((record) => {
    const grid = record.cells.map(cellToEmoji).join('');
    if (!includeSpoilers) return grid;

    const flagEmoji = countryCodeToFlagEmoji(record.flag.code);
    const name = getCountryName(record.flag.code);
    return flagEmoji ? `${flagEmoji} | ${grid} ${name}` : `${grid} ${name}`;
  });

  if (includeSpoilers && !won) {
    const targetEmoji = countryCodeToFlagEmoji(target.code);
    const targetName = getCountryName(target.code);
    rows.push(targetEmoji ? `🎯 ${targetEmoji} ${targetName}` : `🎯 ${targetName}`);
  }

  const lines: string[] = [header, ...rows];
  let text = lines.join('\n');

  const resolvedUrl = shareUrl === undefined ? DEFAULT_SHARE_URL : shareUrl;
  const trimmedUrl = resolvedUrl?.trim();
  if (trimmedUrl) {
    text += `\n\n${trimmedUrl}`;
  }

  return text;
}
