import { getCountryName, SUPPORTED_LOCALES, type Locale } from '../i18n';
import type { Flag } from './types';

/**
 * Normalizes Turkish, Spanish & accented Latin characters for forgiving search
 * ("turkiye" == "Türkiye" == "espana" == "España" == "İran" == "iran").
 */
export function normalizeQuery(input: string): string {
  return input
    .trim()
    .replace(/İ/g, 'i')
    .replace(/I/g, 'i')
    .replace(/ı/g, 'i')
    .toLocaleLowerCase('tr-TR')
    .replace(/ğ/g, 'g')
    .replace(/ü/g, 'u')
    .replace(/ş/g, 's')
    .replace(/ö/g, 'o')
    .replace(/ç/g, 'c')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function searchFlags(
  flags: Flag[],
  query: string,
  excludedCodes: Set<string>,
  limit = 10,
  locale: Locale = 'tr',
): Flag[] {
  const q = normalizeQuery(query);
  const available = flags.filter((f) => !excludedCodes.has(f.code));

  const sortByLocale = (a: Flag, b: Flag) =>
    getCountryName(a.code, locale).localeCompare(getCountryName(b.code, locale), locale);

  if (!q) {
    return available.slice().sort(sortByLocale).slice(0, limit);
  }

  const otherLocales = SUPPORTED_LOCALES.filter((l) => l !== locale);
  const scored: Array<{ flag: Flag; score: number }> = [];

  for (const flag of available) {
    const primaryNorm = normalizeQuery(getCountryName(flag.code, locale));
    const otherNorms = otherLocales.map((l) => normalizeQuery(getCountryName(flag.code, l)));
    const aliasNorms = flag.aliases.map(normalizeQuery);

    let best = 0;

    if (primaryNorm === q || otherNorms.includes(q) || aliasNorms.includes(q)) {
      best = 100;
    } else if (primaryNorm.startsWith(q)) {
      best = 85;
    } else if (
      otherNorms.some((n) => n.startsWith(q)) ||
      (q.length >= 2 && aliasNorms.some((a) => a.startsWith(q)))
    ) {
      best = 75;
    } else if (
      primaryNorm.split(' ').some((word) => word.startsWith(q)) ||
      otherNorms.some((n) => n.split(' ').some((word) => word.startsWith(q)))
    ) {
      best = 65;
    } else if (q.length >= 2 && primaryNorm.includes(q)) {
      best = 50;
    } else if (q.length >= 2 && otherNorms.some((n) => n.includes(q))) {
      best = 40;
    } else if (q.length >= 3 && aliasNorms.some((a) => a.includes(q))) {
      best = 35;
    }

    if (best > 0) {
      scored.push({ flag, score: best });
    }
  }

  return scored
    .sort((a, b) => b.score - a.score || sortByLocale(a.flag, b.flag))
    .slice(0, limit)
    .map((item) => item.flag);
}
