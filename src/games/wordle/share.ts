import { MAX_GUESSES } from '../../core/config';
import type { GameMode } from '../../core/gameMode';
import type { CellComparison, Flag, GuessRecord, Verdict } from '../../core/types';
import type { GameStatus } from './store';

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
    return flagEmoji ? `${grid} ${flagEmoji} ${name}` : `${grid} ${name}`;
  });

  if (includeSpoilers && !won) {
    const targetEmoji = countryCodeToFlagEmoji(target.code);
    const targetName = getCountryName(target.code);
    rows.push(targetEmoji ? `🎯 ${targetEmoji} ${targetName}` : `🎯 ${targetName}`);
  }

  const sections: string[] = [header];
  if (rows.length > 0) {
    sections.push(rows.join('\n'));
  }

  const trimmedUrl = shareUrl?.trim();
  if (trimmedUrl) {
    sections.push(trimmedUrl);
  }

  return sections.join('\n\n');
}

export function getPublicShareUrl(): string | null {
  if (typeof window === 'undefined') return null;
  const { origin, hostname } = window.location;
  if (!origin || origin === 'null') return null;
  if (hostname === 'localhost' || hostname === '127.0.0.1' || hostname === '::1') {
    return null;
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
