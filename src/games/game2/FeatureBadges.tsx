import { LayoutGrid, Sparkles } from 'lucide-react';
import { COLOR_META } from '../../core/labels';
import type { FlagColor, FlagSymbol, Layout } from '../../core/types';
import { useI18n } from '../../i18n';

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
  const { t, getColorLabel, getLayoutLabel, getSymbolLabel } = useI18n();

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {colors.map((color) => {
        const meta = COLOR_META[color];
        const label = getColorLabel(color);
        return (
          <span
            key={`color-${color}`}
            title={label}
            aria-label={label}
            className={`${compact ? 'w-3.5 h-3.5' : 'w-4 h-4'} inline-block rounded-full shrink-0 shadow-2xs`}
            style={{
              backgroundColor: meta.hex,
              border: meta.borderHex ? `1.5px solid ${meta.borderHex}` : '1px solid rgba(0,0,0,0.16)',
            }}
          />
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
          {getLayoutLabel(layout)}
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
          {getSymbolLabel(symbol)}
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
            {t('chain.noSymbol')}
          </span>
        </>
      )}
    </div>
  );
}
