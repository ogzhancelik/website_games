import { ArrowDown, ArrowUp, CheckCircle2, Flag as FlagIcon, Play, X } from 'lucide-react';
import { useEffect, useMemo } from 'react';
import { evaluateGuess, getActiveCategories } from '../../core/compare';
import { getFlagByCode } from '../../core/flags';
import { COLOR_META } from '../../core/labels';
import type { CellComparison, Verdict } from '../../core/types';
import { useI18n } from '../../i18n';

interface WelcomeDemoModalProps {
  open: boolean;
  onClose: () => void;
}

const DEMO_TARGET_CODE = 'nl';
const DEMO_GUESS_CODES = ['jp', 'it', 'fr', 'nl'] as const;

const VERDICT_STYLES: Record<Verdict, string> = {
  match: 'bg-[#2d7a4d] border-[#215e3a] text-white',
  partial: 'bg-[#de9e24] border-[#b87f13] text-[#1f180c]',
  miss: 'bg-[#c44932] border-[#9e3521] text-white',
  neutral: 'bg-[#7c766e] border-[#5f5a53] text-white',
};

const SUBTEXT_STYLES: Record<Verdict, string> = {
  match: 'bg-black/15 text-white',
  partial: 'bg-black/12 text-[#1f180c]',
  miss: 'bg-black/15 text-white/95',
  neutral: 'bg-black/15 text-white/95',
};

function MiniCell({
  cell,
  delayMs,
  compactLabel,
}: {
  cell: CellComparison;
  delayMs: number;
  compactLabel?: string;
}) {
  const { t, getColorLabel } = useI18n();
  const isNumeric = cell.categoryId === 'colorCount' || cell.categoryId === 'symbolCount';
  const isColorsOnly = cell.categoryId === 'colors' && cell.colorDots && cell.colorDots.length > 0;
  const showSecondary =
    Boolean(cell.secondaryText) && cell.secondaryText !== t('comparison.differentBandDirection');

  return (
    <div
      style={{ animationDelay: `${delayMs}ms` }}
      className={`animate-tile rounded-lg border-b-2 px-1.5 py-1.5 min-h-[54px] flex flex-col items-center justify-center text-center shadow-2xs ${VERDICT_STYLES[cell.verdict]}`}
    >
      {compactLabel && (
        <span className="text-[9px] font-bold uppercase tracking-wider opacity-80 leading-none mb-1 truncate max-w-full">
          {compactLabel}
        </span>
      )}

      {cell.colorDots && cell.colorDots.length > 0 && (
        <div
          className={`flex items-center justify-center flex-wrap ${
            isColorsOnly ? 'gap-1.5 my-0.5' : 'gap-0.5 mb-0.5'
          }`}
          aria-label={cell.primaryText}
        >
          {cell.colorDots.map((c) => (
            <span
              key={c}
              title={getColorLabel(c)}
              style={{ backgroundColor: COLOR_META[c].hex }}
              className={
                isColorsOnly
                  ? 'w-4 h-4 rounded-full border border-black/35 shadow-xs inline-block'
                  : 'w-2.5 h-2.5 rounded-full border border-black/30 inline-block'
              }
            />
          ))}
        </div>
      )}

      {!isColorsOnly && (
        <div className="flex items-center justify-center gap-0.5">
          <span
            className={
              isNumeric
                ? 'text-base font-extrabold leading-none tracking-tight'
                : 'text-[10px] sm:text-[11px] font-bold leading-tight line-clamp-2'
            }
          >
            {cell.primaryText}
          </span>
          {cell.direction === 'up' && (
            <ArrowUp
              className="w-3.5 h-3.5 stroke-[2.75] shrink-0"
              aria-label={t('comparison.higherAria')}
            />
          )}
          {cell.direction === 'down' && (
            <ArrowDown
              className="w-3.5 h-3.5 stroke-[2.75] shrink-0"
              aria-label={t('comparison.lowerAria')}
            />
          )}
        </div>
      )}

      {showSecondary && (
        <span
          className={`mt-1 text-[9px] font-bold px-1.5 py-0.5 rounded-full leading-none truncate max-w-full ${SUBTEXT_STYLES[cell.verdict]}`}
        >
          {cell.secondaryText}
        </span>
      )}
    </div>
  );
}

export function WelcomeDemoModal({ open, onClose }: WelcomeDemoModalProps) {
  const { locale, t, getCountryName } = useI18n();

  useEffect(() => {
    if (!open) return;
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  const categories = useMemo(() => getActiveCategories(locale), [locale]);
  const categoryLabels = useMemo(
    () => Object.fromEntries(categories.map((c) => [c.id, c.label])),
    [categories],
  );

  const demoData = useMemo(() => {
    const target = getFlagByCode(DEMO_TARGET_CODE);
    if (!target) return null;

    const records = DEMO_GUESS_CODES.map((code) => getFlagByCode(code))
      .filter((flag): flag is NonNullable<typeof flag> => Boolean(flag))
      .map((flag) => evaluateGuess(flag, target, categories, locale));

    return { target, records };
  }, [categories, locale]);

  if (!open || !demoData) return null;

  const targetName = getCountryName(demoData.target.code);

  return (
    <div
      className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[2px] flex items-center justify-center p-2.5 sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="welcome-demo-title"
    >
      <div
        className="bg-[#fffdf9] border border-[#cfc3ac] rounded-2xl max-w-3xl w-full max-h-[92dvh] overflow-y-auto overscroll-contain p-3.5 sm:p-5 shadow-2xl space-y-3"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-[#ece4d4] pb-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-[#22201d] text-[#fffdf9] flex items-center justify-center shrink-0">
              <FlagIcon className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h2
                id="welcome-demo-title"
                className="font-display text-base sm:text-lg font-bold text-[#22201d] leading-tight"
              >
                {t('wordle.welcome.title')}
              </h2>
              <p className="text-xs text-[#6b6359] mt-0.5">
                {t('wordle.welcome.subtitle')}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t('wordle.help.closeAria')}
            className="p-1.5 rounded-lg hover:bg-[#ede5d5] text-[#6b6359] cursor-pointer shrink-0"
          >
            <X className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>
        </div>

        {/* Compact Color Legend */}
        <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
          <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg bg-[#2d7a4d] text-white font-semibold">
            {t('wordle.welcome.legendGreen')}
          </span>
          <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg bg-[#de9e24] text-[#1f180c] font-semibold">
            {t('wordle.welcome.legendYellow')}
          </span>
          <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg bg-[#c44932] text-white font-semibold">
            {t('wordle.welcome.legendRed')}
          </span>
          <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg bg-[#7c766e] text-white font-semibold">
            {t('wordle.welcome.legendGray')}
          </span>
        </div>

        {/* Mini Pre-Played Game Screen */}
        <div className="rounded-xl bg-[#f6f1e7] border border-[#dfd5c2] p-2.5 sm:p-3 space-y-2.5">
          {/* Mini Screen Top Bar */}
          <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#e5dccb]">
            <div className="flex items-center gap-2 min-w-0">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#6b6359]">
                {t('wordle.welcome.exampleBadge')}
              </span>
              <span className="text-[#cfc3ac]" aria-hidden="true">
                •
              </span>
              <div className="flex items-center gap-1.5 min-w-0">
                <span className="text-xs text-[#6b6359] font-medium">
                  {t('wordle.welcome.targetLabel')}
                </span>
                <img
                  src={demoData.target.image}
                  alt={targetName}
                  className="w-5 h-3.5 object-cover rounded-[3px] border border-[#cfc3ac] shrink-0"
                />
                <span className="text-xs font-bold text-[#22201d] truncate">{targetName}</span>
              </div>
            </div>
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#2d7a4d] bg-[#e5f3ea] border border-[#b7dfc5] px-2 py-0.5 rounded-full shrink-0">
              <CheckCircle2 className="w-3 h-3" />
              {t('wordle.welcome.solvedIn', { count: demoData.records.length })}
            </span>
          </div>

          {/* Desktop / Tablet Mini Table (>= sm) */}
          <div className="hidden sm:block">
            <div className="grid grid-cols-[126px_repeat(6,minmax(0,1fr))] gap-1.5 px-0.5 pb-1.5">
              <div className="text-[10px] font-bold uppercase tracking-wider text-[#6b6359] pl-1">
                {t('wordle.welcome.guessColumn')}
              </div>
              {categories.map((cat) => (
                <div
                  key={cat.id}
                  className="text-[10px] font-bold uppercase tracking-wider text-[#595248] text-center truncate"
                  title={cat.label}
                >
                  {cat.label}
                </div>
              ))}
            </div>

            <div className="space-y-1.5">
              {demoData.records.map((record, rowIdx) => {
                const countryName = getCountryName(record.flag.code);
                const isWinner = record.isCorrectCountry;
                return (
                  <div
                    key={record.flag.code}
                    className={`grid grid-cols-[126px_repeat(6,minmax(0,1fr))] gap-1.5 items-stretch rounded-xl ${
                      isWinner
                        ? 'p-1.5 -mx-1.5 bg-[#2d7a4d]/20 ring-2 ring-[#2d7a4d] shadow-xs'
                        : ''
                    }`}
                  >
                    <div
                      className={`rounded-lg border px-2 py-1.5 flex items-center gap-1.5 min-w-0 ${
                        isWinner
                          ? 'bg-[#d8efe0] border-[#2d7a4d]/70'
                          : 'bg-[#fffdf9] border-[#dfd5c2]'
                      }`}
                    >
                      <span
                        className={`w-4 h-4 rounded-full text-[10px] font-bold flex items-center justify-center shrink-0 ${
                          isWinner
                            ? 'bg-[#2d7a4d] text-white'
                            : 'bg-[#ede5d5] text-[#595248]'
                        }`}
                      >
                        {rowIdx + 1}
                      </span>
                      <img
                        src={record.flag.image}
                        alt={countryName}
                        className="w-7 h-5 object-cover rounded-[3px] border border-[#dfd5c2] shrink-0 bg-[#f6f1e7]"
                      />
                      <span
                        className={`font-bold text-xs truncate ${
                          isWinner ? 'text-[#1b4f31]' : 'text-[#22201d]'
                        }`}
                      >
                        {countryName}
                      </span>
                    </div>

                    {record.cells.map((cell, cellIdx) => (
                      <MiniCell
                        key={cell.categoryId}
                        cell={cell}
                        delayMs={rowIdx * 90 + cellIdx * 25}
                      />
                    ))}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Mobile Compact Cards (< sm) */}
          <div className="sm:hidden space-y-2">
            {demoData.records.map((record, rowIdx) => {
              const countryName = getCountryName(record.flag.code);
              const isWinner = record.isCorrectCountry;
              return (
                <div
                  key={record.flag.code}
                  className={`rounded-xl border p-2 space-y-1.5 ${
                    isWinner
                      ? 'border-2 border-[#2d7a4d] ring-2 ring-[#2d7a4d]/35 bg-[#d8efe0] shadow-xs'
                      : 'border-[#dfd5c2] bg-[#fffdf9]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className={`w-5 h-5 rounded-full text-[11px] font-bold flex items-center justify-center shrink-0 ${
                          isWinner
                            ? 'bg-[#2d7a4d] text-white'
                            : 'bg-[#ede5d5] text-[#595248]'
                        }`}
                      >
                        {rowIdx + 1}
                      </span>
                      <img
                        src={record.flag.image}
                        alt={countryName}
                        className="w-7 h-5 object-cover rounded-[3px] border border-[#dfd5c2] shrink-0"
                      />
                      <span className="font-bold text-xs text-[#22201d] truncate">
                        {countryName}
                      </span>
                    </div>
                    {isWinner && (
                      <CheckCircle2 className="w-4 h-4 text-[#2d7a4d] shrink-0" />
                    )}
                  </div>
                  <div className="grid grid-cols-3 gap-1.5">
                    {record.cells.map((cell, cellIdx) => (
                      <MiniCell
                        key={cell.categoryId}
                        cell={cell}
                        compactLabel={categoryLabels[cell.categoryId] ?? cell.categoryId}
                        delayMs={rowIdx * 80 + cellIdx * 20}
                      />
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer CTA */}
        <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-2 pt-0.5">
          <p className="text-[11px] text-[#6b6359] text-center sm:text-left">
            {t('wordle.welcome.footerHint')}
          </p>
          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-[#22201d] hover:bg-[#383530] text-[#fffdf9] text-sm font-semibold flex items-center justify-center gap-2 shadow-xs transition-all cursor-pointer active:scale-[0.98]"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>{t('wordle.welcome.startPlaying')}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
