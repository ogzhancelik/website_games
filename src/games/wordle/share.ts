import { MAX_GUESSES } from '../../core/config';
import type { GameMode } from '../../core/gameMode';
import type { CellComparison, Flag, GuessRecord, Verdict } from '../../core/types';
import type { GameStatus } from './store';

export const DEFAULT_SHARE_URL = 'https://flagsle.kybele.dev';

const VERDICT_EMOJI: Record<Verdict, string> = {
  match: '🟩',
  partial: '🟨',
  miss: '🟥',
  neutral: '⬜',
};

function cellToEmoji(cell: CellComparison): string {
  if (cell.verdict === 'match') return VERDICT_EMOJI.match;
  if (cell.direction === 'up') return '⬆️';
  if (cell.direction === 'down') return '⬇️';
  return VERDICT_EMOJI[cell.verdict];
}

export function countryCodeToFlagEmoji(code: string): string {
  const normalized = code.trim().toUpperCase();
  if (!/^[A-Z]{2}$/.test(normalized)) return '';
  return String.fromCodePoint(
    0x1f1e6 + normalized.charCodeAt(0) - 65,
    0x1f1e6 + normalized.charCodeAt(1) - 65,
  );
}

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

export function getPublicShareUrl(): string {
  if (typeof window === 'undefined') return DEFAULT_SHARE_URL;
  const { origin, hostname } = window.location;
  if (
    !origin ||
    origin === 'null' ||
    hostname === 'localhost' ||
    hostname === '127.0.0.1' ||
    hostname === '::1'
  ) {
    return DEFAULT_SHARE_URL;
  }
  return origin;
}

export async function copyTextToClipboard(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fall through to execCommand fallback
    }
  }

  if (typeof document === 'undefined') return false;

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.top = '-9999px';
    textarea.style.left = '-9999px';
    document.body.appendChild(textarea);
    textarea.select();
    textarea.setSelectionRange(0, text.length);
    const copied = document.execCommand('copy');
    document.body.removeChild(textarea);
    return copied;
  } catch {
    return false;
  }
}
