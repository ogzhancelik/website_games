import { Check, ChevronDown, ChevronUp, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { LayoutPreviewSvg, SymbolPreviewSvg } from '../../components/FlagAttributeIcons';
import { deriveHints, type HintStatus } from '../../core/hints';
import { ALL_COLORS, ALL_LAYOUTS, ALL_SYMBOLS, COLOR_META } from '../../core/labels';
import { useI18n } from '../../i18n';
import { useWordleStore } from './store';

const STATUS_ORDER: Record<HintStatus, number> = {
  confirmed: 0,
  possible: 1,
  eliminated: 2,
  unknown: 3,
};

function statusCardClasses(status: HintStatus): string {
  if (status === 'confirmed') {
    return 'bg-[#e3f3e9] border-[#2d7a4d] text-[#1c5232] font-bold shadow-2xs';
  }
  if (status === 'possible') {
    return 'bg-[#fdf0cc] border-[#de9e24] text-[#6b4806] font-semibold shadow-2xs';
  }
  if (status === 'eliminated') {
    return 'bg-[#fbeae6] border-[#c44932] text-[#8f2d1b] font-semibold shadow-2xs';
  }
  return 'bg-[#faf6ee] border-[#dfd5c2] text-[#3d3934] font-medium';
}

export function HintPanel() {
  const { t, getColorLabel, getSymbolLabel, getLayoutLabel } = useI18n();
  const { guesses } = useWordleStore();
  const [showAllColors, setShowAllColors] = useState(false);
  const [showAllSymbols, setShowAllSymbols] = useState(false);
  const [showAllLayouts, setShowAllLayouts] = useState(false);

  const hints = useMemo(() => deriveHints(guesses), [guesses]);

  const visibleColors = useMemo(() => {
    const items = ALL_COLORS.filter((c) => showAllColors || hints.colors[c] !== 'unknown');
    return items.sort((a, b) => STATUS_ORDER[hints.colors[a]] - STATUS_ORDER[hints.colors[b]]);
  }, [hints, showAllColors]);

  const visibleSymbols = useMemo(() => {
    const items = ALL_SYMBOLS.filter((s) => showAllSymbols || hints.symbols[s] !== 'unknown');
    return items.sort((a, b) => STATUS_ORDER[hints.symbols[a]] - STATUS_ORDER[hints.symbols[b]]);
  }, [hints, showAllSymbols]);

  const visibleLayouts = useMemo(() => {
    const items = ALL_LAYOUTS.filter((l) => showAllLayouts || hints.layouts[l] !== 'unknown');
    return items.sort((a, b) => STATUS_ORDER[hints.layouts[a]] - STATUS_ORDER[hints.layouts[b]]);
  }, [hints, showAllLayouts]);

  return (
    <section className="grid grid-cols-1 lg:grid-cols-3 gap-3 sm:gap-4 items-start">
      {/* 1. Colors */}
      <div className="bg-[#fffdf9] border border-[#dfd5c2] rounded-2xl p-3.5 sm:p-4 shadow-2xs">
        <button
          type="button"
          onClick={() => setShowAllColors((prev) => !prev)}
          className="w-full flex items-center justify-between text-left mb-2.5 sm:mb-3 group cursor-pointer"
          aria-expanded={showAllColors}
        >
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#595248] group-hover:text-[#22201d] transition-colors">
            {t('wordle.hints.colorsTitle')}
            {showAllColors ? (
              <ChevronUp className="w-4 h-4 text-[#8a8073] group-hover:text-[#22201d]" />
            ) : (
              <ChevronDown className="w-4 h-4 text-[#8a8073] group-hover:text-[#22201d]" />
            )}
          </span>
          <span className="text-[11px] font-medium text-[#8a8073]">
            {showAllColors ? t('wordle.hints.onlyHints') : t('wordle.hints.showAll')}
          </span>
        </button>

        {visibleColors.length === 0 ? (
          <p className="text-xs text-[#9a9083] py-1">{t('wordle.hints.noHintsYet')}</p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {visibleColors.map((color) => {
              const st = hints.colors[color];
              const meta = COLOR_META[color];
              return (
                <span
                  key={color}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-xs transition-all ${statusCardClasses(st)}`}
                >
                  <span
                    style={{
                      backgroundColor: meta.hex,
                      borderColor: meta.borderHex ?? 'rgba(0,0,0,0.25)',
                    }}
                    className="w-3.5 h-3.5 rounded-full border shrink-0"
                  />
                  <span>{getColorLabel(color)}</span>
                  {st === 'confirmed' && <Check className="w-3.5 h-3.5 text-[#2d7a4d]" />}
                  {st === 'eliminated' && <X className="w-3.5 h-3.5 text-[#c44932]" />}
                </span>
              );
            })}
          </div>
        )}
      </div>

      {/* 2. Symbols */}
      <div className="bg-[#fffdf9] border border-[#dfd5c2] rounded-2xl p-3.5 sm:p-4 shadow-2xs">
        <button
          type="button"
          onClick={() => setShowAllSymbols((prev) => !prev)}
          className="w-full flex items-center justify-between text-left mb-2.5 sm:mb-3 group cursor-pointer"
          aria-expanded={showAllSymbols}
        >
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#595248] group-hover:text-[#22201d] transition-colors">
            {t('wordle.hints.symbolsTitle')}
            {showAllSymbols ? (
              <ChevronUp className="w-4 h-4 text-[#8a8073] group-hover:text-[#22201d]" />
            ) : (
              <ChevronDown className="w-4 h-4 text-[#8a8073] group-hover:text-[#22201d]" />
            )}
          </span>
          <span className="text-[11px] font-medium text-[#8a8073]">
            {showAllSymbols ? t('wordle.hints.onlyHints') : t('wordle.hints.showAll')}
          </span>
        </button>

        {visibleSymbols.length === 0 ? (
          <p className="text-xs text-[#9a9083] py-1">{t('wordle.hints.noHintsYet')}</p>
        ) : (
          <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-3 gap-2">
            {visibleSymbols.map((sym) => {
              const st = hints.symbols[sym];
              return (
                <div
                  key={sym}
                  className={`relative rounded-xl border px-2 py-2 flex flex-col items-center justify-center text-center gap-1.5 transition-all ${statusCardClasses(st)}`}
                >
                  {st === 'confirmed' && (
                    <Check className="w-3.5 h-3.5 text-[#2d7a4d] absolute top-1.5 right-1.5" />
                  )}
                  {st === 'eliminated' && (
                    <X className="w-3.5 h-3.5 text-[#c44932] absolute top-1.5 right-1.5" />
                  )}
                  <SymbolPreviewSvg symbol={sym} className="w-6.5 h-6.5" />
                  <span className="text-[11px] leading-tight">{getSymbolLabel(sym)}</span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 3. Layout */}
      <div className="bg-[#fffdf9] border border-[#dfd5c2] rounded-2xl p-3.5 sm:p-4 shadow-2xs">
        <button
          type="button"
          onClick={() => setShowAllLayouts((prev) => !prev)}
          className="w-full flex items-center justify-between text-left mb-2.5 sm:mb-3 group cursor-pointer"
          aria-expanded={showAllLayouts}
        >
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#595248] group-hover:text-[#22201d] transition-colors">
            {t('wordle.hints.layoutsTitle')}
            {showAllLayouts ? (
              <ChevronUp className="w-4 h-4 text-[#8a8073] group-hover:text-[#22201d]" />
            ) : (
              <ChevronDown className="w-4 h-4 text-[#8a8073] group-hover:text-[#22201d]" />
            )}
          </span>
          <span className="text-[11px] font-medium text-[#8a8073]">
            {showAllLayouts ? t('wordle.hints.onlyHints') : t('wordle.hints.showAll')}
          </span>
        </button>

        {visibleLayouts.length === 0 ? (
          <p className="text-xs text-[#9a9083] py-1">{t('wordle.hints.noHintsYet')}</p>
        ) : (
          <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-3 gap-2">
            {visibleLayouts.map((lay) => {
              const st = hints.layouts[lay];
              return (
                <div
                  key={lay}
                  className={`relative rounded-xl border px-2 py-2 flex flex-col items-center justify-center text-center gap-1.5 transition-all ${statusCardClasses(st)}`}
                >
                  {st === 'confirmed' && (
                    <Check className="w-3.5 h-3.5 text-[#2d7a4d] absolute top-1.5 right-1.5" />
                  )}
                  {st === 'eliminated' && (
                    <X className="w-3.5 h-3.5 text-[#c44932] absolute top-1.5 right-1.5" />
                  )}
                  <LayoutPreviewSvg layout={lay} className="w-10 h-7" />
                  <span className="text-[11px] leading-tight">{getLayoutLabel(lay)}</span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
