import { LayoutGrid, Sparkles } from 'lucide-react';
import { COLOR_META, LAYOUT_LABELS, SYMBOL_LABELS } from '../../core/labels';
import type { FlagColor, FlagSymbol, Layout } from '../../core/types';

interface FeatureBadgesProps {
  colors: FlagColor[];
  symbols: FlagSymbol[];
  layouts?: Layout[];
  compact?: boolean;
  showEmptySymbolHint?: boolean;
}

export function FeatureBadges({
  colors,
  symbols,
  layouts = [],
  compact = false,
  showEmptySymbolHint = false,
}: FeatureBadgesProps) {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {colors.map((color) => {
        const meta = COLOR_META[color];
        return (
          <span
            key={`color-${color}`}
            className={`inline-flex items-center gap-1.5 rounded-full bg-[#f6f1e7] border border-[#dfd5c2] text-[#22201d] font-medium ${
              compact ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-0.5 text-xs'
            }`}
          >
            <span
              className="w-2.5 h-2.5 rounded-full shrink-0"
              style={{
                backgroundColor: meta.hex,
                border: meta.borderHex ? `1px solid ${meta.borderHex}` : '1px solid rgba(0,0,0,0.12)',
              }}
            />
            {meta.tr}
          </span>
        );
      })}

      {layouts.map((layout) => (
        <span
          key={`layout-${layout}`}
          className={`inline-flex items-center gap-1 rounded-full bg-[#e9eff5] border border-[#c7d6e6] text-[#233b54] font-semibold ${
            compact ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-0.5 text-xs'
          }`}
        >
          <LayoutGrid className="w-3 h-3 text-[#4b6f94]" />
          {LAYOUT_LABELS[layout]}
        </span>
      ))}

      {symbols.map((symbol) => (
        <span
          key={`symbol-${symbol}`}
          className={`inline-flex items-center gap-1 rounded-full bg-[#fdf3d7] border border-[#e6cb7a] text-[#6b4d08] font-semibold ${
            compact ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-0.5 text-xs'
          }`}
        >
          <Sparkles className="w-3 h-3 text-[#b8820d]" />
          {SYMBOL_LABELS[symbol]}
        </span>
      ))}

      {showEmptySymbolHint && symbols.length === 0 && (
        <>
          <span className="text-[#cfc3ac] select-none px-0.5" aria-hidden="true">
            |
          </span>
          <span
            className={`inline-flex items-center rounded-full bg-[#fbeae5] border border-[#e8bfb4] text-[#a63420] font-semibold ${
              compact ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-0.5 text-xs'
            }`}
          >
            Sembol yok
          </span>
        </>
      )}
    </div>
  );
}
