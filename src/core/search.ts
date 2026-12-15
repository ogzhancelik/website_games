import type { Flag } from './types';

/**
 * Normalizes Turkish & accented Latin characters for forgiving search ("turkiye" == "Türkiye" == "İran" == "iran").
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
): Flag[] {
  const q = normalizeQuery(query);
  const available = flags.filter((f) => !excludedCodes.has(f.code));

  if (!q) {
    return available
      .slice()
      .sort((a, b) => a.names.tr.localeCompare(b.names.tr, 'tr'))
      .slice(0, limit);
  }

  const scored: Array<{ flag: Flag; score: number }> = [];

  for (const flag of available) {
    const trNorm = normalizeQuery(flag.names.tr);
    const enNorm = normalizeQuery(flag.names.en);
    const aliasNorms = flag.aliases.map(normalizeQuery);

    let best = 0;

    if (trNorm === q || enNorm === q || aliasNorms.includes(q)) {
      best = 100;
    } else if (trNorm.startsWith(q)) {
      best = 85;
    } else if (enNorm.startsWith(q) || (q.length >= 2 && aliasNorms.some((a) => a.startsWith(q)))) {
      best = 75;
    } else if (
      trNorm.split(' ').some((word) => word.startsWith(q)) ||
      enNorm.split(' ').some((word) => word.startsWith(q))
    ) {
      best = 65;
    } else if (q.length >= 2 && trNorm.includes(q)) {
      best = 50;
    } else if (q.length >= 2 && enNorm.includes(q)) {
      best = 40;
    } else if (q.length >= 3 && aliasNorms.some((a) => a.includes(q))) {
      best = 35;
    }

    if (best > 0) {
      scored.push({ flag, score: best });
    }
  }

  return scored
    .sort((a, b) => b.score - a.score || a.flag.names.tr.localeCompare(b.flag.names.tr, 'tr'))
    .slice(0, limit)
    .map((item) => item.flag);
}
