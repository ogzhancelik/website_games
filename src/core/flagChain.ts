import type { Flag, FlagColor, FlagSymbol, Layout } from './types';

export interface SharedFeatures {
  colors: FlagColor[];
  symbols: FlagSymbol[];
  layouts: Layout[];
  matchedCategoryCount: number;
}

export interface ChainPair {
  start: Flag;
  target: Flag;
  optimalPath: Flag[];
}

export const MIN_SHARED_CATEGORIES = 2;

/**
 * Returns the colors, symbols, and layouts shared by two flags,
 * along with how many distinct categories (0-3) have at least one match.
 * Region/continent is ignored.
 */
export function getSharedFeatures(a: Flag, b: Flag): SharedFeatures {
  const bColors = new Set(b.colors);
  const bSymbols = new Set(b.symbols);
  const bLayouts = new Set(b.layouts);

  const colors = a.colors.filter((c) => bColors.has(c));
  const symbols = a.symbols.filter((s) => bSymbols.has(s));
  const layouts = a.layouts.filter((l) => bLayouts.has(l));

  const matchedCategoryCount =
    (colors.length > 0 ? 1 : 0) +
    (symbols.length > 0 ? 1 : 0) +
    (layouts.length > 0 ? 1 : 0);

  return { colors, symbols, layouts, matchedCategoryCount };
}

/**
 * Two distinct flags can be linked if they match in at least 2 different categories
 * among colors, symbols, and layouts.
 */
export function canLinkFlags(a: Flag, b: Flag): boolean {
  if (a.code === b.code) return false;
  return getSharedFeatures(a, b).matchedCategoryCount >= MIN_SHARED_CATEGORIES;
}

/**
 * Runs BFS from startCode and returns distances and parent pointers.
 */
function bfsFrom(flags: Flag[], startCode: string) {
  const byCode = new Map(flags.map((f) => [f.code, f]));
  const start = byCode.get(startCode);
  const dist = new Map<string, number>();
  const parent = new Map<string, string | null>();
  if (!start) return { dist, parent, byCode };

  dist.set(start.code, 0);
  parent.set(start.code, null);
  const queue: Flag[] = [start];

  while (queue.length > 0) {
    const current = queue.shift()!;
    const currentDist = dist.get(current.code)!;

    for (const candidate of flags) {
      if (dist.has(candidate.code)) continue;
      if (!canLinkFlags(current, candidate)) continue;

      dist.set(candidate.code, currentDist + 1);
      parent.set(candidate.code, current.code);
      queue.push(candidate);
    }
  }

  return { dist, parent, byCode };
}

function reconstructPath(
  byCode: Map<string, Flag>,
  parent: Map<string, string | null>,
  targetCode: string,
): Flag[] | null {
  if (!parent.has(targetCode)) return null;
  const path: Flag[] = [];
  let cursor: string | null = targetCode;
  while (cursor !== null) {
    const flag = byCode.get(cursor);
    if (!flag) return null;
    path.push(flag);
    cursor = parent.get(cursor) ?? null;
  }
  return path.reverse();
}

/**
 * Finds a shortest valid chain of flags from startCode to targetCode using BFS.
 * Returns the full path [start, ..., target], or null if unreachable.
 */
export function findShortestPath(
  flags: Flag[],
  startCode: string,
  targetCode: string,
): Flag[] | null {
  const { parent, byCode } = bfsFrom(flags, startCode);
  if (!byCode.has(startCode) || !byCode.has(targetCode)) return null;
  return reconstructPath(byCode, parent, targetCode);
}

export function pairKey(startCode: string, targetCode: string): string {
  return [startCode, targetCode].sort().join(':');
}

/**
 * Picks a start and target flag pair for Game 2.
 * Prefers pairs whose shortest path is at least 3 steps (2+ intermediate flags),
 * falling back to 2 steps if none exist in the provided dataset.
 */
export function pickStartAndTarget(
  flags: Flag[],
  options?: {
    excludePairKey?: string;
    forcedStart?: string;
    forcedTarget?: string;
    minSteps?: number;
  },
): ChainPair {
  const byCode = new Map(flags.map((f) => [f.code, f]));

  if (options?.forcedStart && options?.forcedTarget && options.forcedStart !== options.forcedTarget) {
    const start = byCode.get(options.forcedStart.toLowerCase());
    const target = byCode.get(options.forcedTarget.toLowerCase());
    if (start && target) {
      const optimalPath = findShortestPath(flags, start.code, target.code) ?? [start, target];
      return { start, target, optimalPath };
    }
  }

  const desiredMinSteps = options?.minSteps ?? 3;
  const shuffledStarts = [...flags].sort(() => Math.random() - 0.5);

  for (const targetMinSteps of [desiredMinSteps, 2]) {
    for (const start of shuffledStarts) {
      const { dist, parent } = bfsFrom(flags, start.code);
      const candidates = flags.filter((f) => {
        const d = dist.get(f.code);
        if (d === undefined || d < targetMinSteps) return false;
        if (options?.excludePairKey && pairKey(start.code, f.code) === options.excludePairKey) {
          return false;
        }
        return true;
      });

      if (candidates.length > 0) {
        const target = candidates[Math.floor(Math.random() * candidates.length)];
        const optimalPath = reconstructPath(byCode, parent, target.code);
        if (optimalPath) {
          return { start, target, optimalPath };
        }
      }
    }
  }

  const start = flags[0];
  const target = flags[Math.min(1, flags.length - 1)];
  const optimalPath = findShortestPath(flags, start.code, target.code) ?? [start, target];
  return { start, target, optimalPath };
}
