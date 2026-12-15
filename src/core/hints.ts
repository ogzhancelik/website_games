import { ALL_COLORS, ALL_LAYOUTS, ALL_SYMBOLS } from './labels';
import type { FlagColor, FlagSymbol, GuessRecord, Layout } from './types';

export type HintStatus = 'unknown' | 'possible' | 'confirmed' | 'eliminated';

export interface DerivedHints {
  colors: Record<FlagColor, HintStatus>;
  symbols: Record<FlagSymbol, HintStatus>;
  layouts: Record<Layout, HintStatus>;
}

const BAND_LAYOUTS: Layout[] = ['horizontal_bands', 'vertical_bands', 'diagonal'];
const CROSS_LAYOUTS: Layout[] = ['cross', 'saltire'];

function getFamilyLayouts(layout: Layout): Layout[] {
  if (BAND_LAYOUTS.includes(layout)) return BAND_LAYOUTS;
  if (CROSS_LAYOUTS.includes(layout)) return CROSS_LAYOUTS;
  return [layout];
}

/**
 * Purely derives public hint states (`confirmed`, `possible`, `eliminated`, `unknown`)
 * from previous guesses without ever accessing `target`.
 */
export function deriveHints(guesses: GuessRecord[]): DerivedHints {
  const colors = Object.fromEntries(ALL_COLORS.map((c) => [c, 'unknown'])) as Record<
    FlagColor,
    HintStatus
  >;
  const symbols = Object.fromEntries(ALL_SYMBOLS.map((s) => [s, 'unknown'])) as Record<
    FlagSymbol,
    HintStatus
  >;
  const layouts = Object.fromEntries(ALL_LAYOUTS.map((l) => [l, 'unknown'])) as Record<
    Layout,
    HintStatus
  >;

  const yellowColors = new Set<FlagColor>();
  const yellowSymbols = new Set<FlagSymbol>();
  const yellowLayouts = new Set<Layout>();

  let exactColorCount: number | null = null;
  let symbolFreeConfirmed = false;

  // 1. Direct match / miss / partial observations
  for (const g of guesses) {
    const colorCell = g.cells.find((c) => c.categoryId === 'colors');
    const colorCountCell = g.cells.find((c) => c.categoryId === 'colorCount');
    const layoutCell = g.cells.find((c) => c.categoryId === 'layout');
    const symbolCell = g.cells.find((c) => c.categoryId === 'symbols');
    const symbolCountCell = g.cells.find((c) => c.categoryId === 'symbolCount');

    if (colorCountCell && colorCountCell.verdict === 'match') {
      exactColorCount = g.flag.colors.length;
    }

    if (symbolCountCell && symbolCountCell.verdict === 'match' && g.flag.symbolCount === 0) {
      symbolFreeConfirmed = true;
    }

    if (colorCell) {
      if (colorCell.verdict === 'miss') {
        for (const c of g.flag.colors) colors[c] = 'eliminated';
      } else if (colorCell.verdict === 'match') {
        const set = new Set(g.flag.colors);
        for (const c of ALL_COLORS) {
          colors[c] = set.has(c) ? 'confirmed' : 'eliminated';
        }
      } else if (colorCell.verdict === 'partial') {
        for (const c of g.flag.colors) yellowColors.add(c);
      }
    }

    if (layoutCell) {
      if (layoutCell.verdict === 'match') {
        const set = new Set(g.flag.layouts);
        for (const l of ALL_LAYOUTS) {
          layouts[l] = set.has(l) ? 'confirmed' : 'eliminated';
        }
      } else if (layoutCell.verdict === 'miss') {
        for (const l of g.flag.layouts) {
          for (const famMember of getFamilyLayouts(l)) {
            if (layouts[famMember] !== 'confirmed') layouts[famMember] = 'eliminated';
          }
        }
      } else if (layoutCell.verdict === 'partial') {
        const overlap = layoutCell.overlapCount ?? 0;
        if (overlap > 0) {
          for (const l of g.flag.layouts) yellowLayouts.add(l);
        } else {
          // Family-only partial match: guessed layouts themselves have 0 overlap -> eliminated;
          // other members of their family are yellow candidates
          const gSet = new Set(g.flag.layouts);
          for (const l of g.flag.layouts) {
            if (layouts[l] !== 'confirmed') layouts[l] = 'eliminated';
            for (const famMember of getFamilyLayouts(l)) {
              if (!gSet.has(famMember)) yellowLayouts.add(famMember);
            }
          }
        }
      }
    }

    if (symbolCell) {
      if (g.flag.symbols.length === 0) {
        if (symbolCell.verdict === 'match') {
          symbolFreeConfirmed = true;
        }
      } else if (symbolCell.verdict === 'match') {
        const set = new Set(g.flag.symbols);
        for (const s of ALL_SYMBOLS) {
          symbols[s] = set.has(s) ? 'confirmed' : 'eliminated';
        }
      } else if (symbolCell.verdict === 'miss') {
        for (const s of g.flag.symbols) {
          symbols[s] = 'eliminated';
        }
      } else if (symbolCell.verdict === 'partial') {
        for (const s of g.flag.symbols) yellowSymbols.add(s);
      }
    }
  }

  if (symbolFreeConfirmed) {
    for (const s of ALL_SYMBOLS) symbols[s] = 'eliminated';
  }

  // 2. Fixpoint constraint propagation for color, symbol, and layout overlap counts ("X ortak")
  let changed = true;
  while (changed) {
    changed = false;

    for (const g of guesses) {
      const colorCell = g.cells.find((c) => c.categoryId === 'colors');
      if (colorCell && colorCell.overlapCount !== undefined) {
        const k = colorCell.overlapCount;
        const confirmedInGuess = g.flag.colors.filter((c) => colors[c] === 'confirmed').length;
        const unknowns = g.flag.colors.filter(
          (c) => colors[c] === 'unknown' || colors[c] === 'possible',
        );
        const needed = k - confirmedInGuess;

        if (unknowns.length > 0 && needed === 0) {
          for (const c of unknowns) {
            colors[c] = 'eliminated';
            changed = true;
          }
        } else if (unknowns.length > 0 && needed === unknowns.length) {
          for (const c of unknowns) {
            colors[c] = 'confirmed';
            changed = true;
          }
        }
      }

      const symbolCell = g.cells.find((c) => c.categoryId === 'symbols');
      if (symbolCell && symbolCell.overlapCount !== undefined && g.flag.symbols.length > 0) {
        const k = symbolCell.overlapCount;
        const confirmedInGuess = g.flag.symbols.filter((s) => symbols[s] === 'confirmed').length;
        const unknowns = g.flag.symbols.filter(
          (s) => symbols[s] === 'unknown' || symbols[s] === 'possible',
        );
        const needed = k - confirmedInGuess;

        if (unknowns.length > 0 && needed === 0) {
          for (const s of unknowns) {
            symbols[s] = 'eliminated';
            changed = true;
          }
        } else if (unknowns.length > 0 && needed === unknowns.length) {
          for (const s of unknowns) {
            symbols[s] = 'confirmed';
            changed = true;
          }
        }
      }

      const layoutCell = g.cells.find((c) => c.categoryId === 'layout');
      if (layoutCell && layoutCell.overlapCount !== undefined && g.flag.layouts.length > 0) {
        const k = layoutCell.overlapCount;
        const confirmedInGuess = g.flag.layouts.filter((l) => layouts[l] === 'confirmed').length;
        const unknowns = g.flag.layouts.filter(
          (l) => layouts[l] === 'unknown' || layouts[l] === 'possible',
        );
        const needed = k - confirmedInGuess;

        if (unknowns.length > 0 && needed === 0) {
          for (const l of unknowns) {
            layouts[l] = 'eliminated';
            changed = true;
          }
        } else if (unknowns.length > 0 && needed === unknowns.length) {
          for (const l of unknowns) {
            layouts[l] = 'confirmed';
            changed = true;
          }
        }
      }
    }

    if (exactColorCount !== null) {
      const totalConfirmed = ALL_COLORS.filter((c) => colors[c] === 'confirmed').length;
      const unknowns = ALL_COLORS.filter((c) => colors[c] === 'unknown');
      if (totalConfirmed === exactColorCount && unknowns.length > 0) {
        for (const c of unknowns) {
          colors[c] = 'eliminated';
          changed = true;
        }
      }
    }
  }

  // 3. Mark any still-unresolved items from yellow ('partial') guesses as 'possible' (Sarı)
  for (const c of yellowColors) {
    if (colors[c] === 'unknown') colors[c] = 'possible';
  }
  for (const s of yellowSymbols) {
    if (symbols[s] === 'unknown') symbols[s] = 'possible';
  }
  for (const l of yellowLayouts) {
    if (layouts[l] === 'unknown') layouts[l] = 'possible';
  }

  return {
    colors,
    symbols,
    layouts,
  };
}
