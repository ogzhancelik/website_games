import type { CellComparison, Verdict } from './types';

export const DEFAULT_SHARE_URL = 'https://flagsle.kybele.dev';

const VERDICT_EMOJI: Record<Verdict, string> = {
  match: '🟩',
  partial: '🟨',
  miss: '🟥',
  neutral: '⬜',
};

export function cellToEmoji(cell: CellComparison): string {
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

export function getPublicShareUrl(path = ''): string {
  const normalizedPath = path ? (path.startsWith('/') ? path : `/${path}`) : '';
  if (typeof window === 'undefined') return `${DEFAULT_SHARE_URL}${normalizedPath}`;
  const { origin, hostname } = window.location;
  if (
    !origin ||
    origin === 'null' ||
    hostname === 'localhost' ||
    hostname === '127.0.0.1' ||
    hostname === '::1'
  ) {
    return `${DEFAULT_SHARE_URL}${normalizedPath}`;
  }
  return `${origin}${normalizedPath}`;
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
