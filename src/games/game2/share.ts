import type { GameMode } from '../../core/gameMode';
import {
  countryCodeToFlagEmoji,
  DEFAULT_SHARE_URL,
  getPublicShareUrl,
} from '../../core/share';
import type { Flag } from '../../core/types';
import type { ChainStatus, ChainStep } from './store';

export const DEFAULT_CHAIN_SHARE_URL = `${DEFAULT_SHARE_URL}/flag-chain`;

export interface BuildChainShareTextOptions {
  start: Flag;
  target: Flag;
  steps: ChainStep[];
  optimalPath: Flag[];
  status: Exclude<ChainStatus, 'playing'>;
  mode: GameMode;
  dailyDate: string | null;
  includeSpoilers: boolean;
  gameTitle: string;
  endlessLabel: string;
  movesLabel: string;
  getCountryName: (code: string) => string;
  shareUrl?: string | null;
}

function formatFlagLine(prefix: string, code: string, name: string): string {
  const emoji = countryCodeToFlagEmoji(code);
  return emoji ? `${prefix} ${emoji} ${name}` : `${prefix} ${name}`;
}

export function buildChainShareText({
  start,
  target,
  steps,
  optimalPath,
  status,
  mode,
  dailyDate,
  includeSpoilers,
  gameTitle,
  endlessLabel,
  movesLabel,
  getCountryName,
  shareUrl,
}: BuildChainShareTextOptions): string {
  const won = status === 'won';
  const movesCount = steps.filter((s) => !s.autoCompleted).length;
  const optimalMoves = Math.max(1, optimalPath.length - 2);
  const isOptimal = won && movesCount <= optimalMoves;

  const headerTag = mode === 'daily' && dailyDate ? dailyDate : `(${endlessLabel})`;
  const score = won ? `${movesLabel}${isOptimal ? ' ⭐' : ''}` : 'X';
  const header = `Flagsle — ${gameTitle} ${headerTag} — ${score}`;

  const startEmoji = countryCodeToFlagEmoji(start.code) || start.code.toUpperCase();
  const targetEmoji = countryCodeToFlagEmoji(target.code) || target.code.toUpperCase();

  const bodyLines: string[] = [];

  if (!includeSpoilers) {
    if (won) {
      const links = Array.from({ length: movesCount }, () => '🔗');
      bodyLines.push([startEmoji, ...links, targetEmoji].join(' ➡️ '));
    } else {
      bodyLines.push(`${startEmoji} ➡️ ❌ ➡️ ${targetEmoji}`);
    }
  } else {
    bodyLines.push(formatFlagLine('🚩', start.code, getCountryName(start.code)));

    const intermediateSteps = steps.filter(
      (s) => !s.autoCompleted && s.flag.code !== target.code,
    );
    for (const step of intermediateSteps) {
      bodyLines.push(formatFlagLine('🔗', step.flag.code, getCountryName(step.flag.code)));
    }

    if (!won) {
      bodyLines.push('❌');
    }

    bodyLines.push(formatFlagLine('🏁', target.code, getCountryName(target.code)));
  }

  let text = [header, ...bodyLines].join('\n');

  const resolvedUrl = shareUrl === undefined ? DEFAULT_CHAIN_SHARE_URL : shareUrl;
  const trimmedUrl = resolvedUrl?.trim();
  if (trimmedUrl) {
    text += `\n\n${trimmedUrl}`;
  }

  return text;
}

export function getChainShareUrl(): string {
  return getPublicShareUrl('/flag-chain');
}
