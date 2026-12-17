import { ArrowDown, ArrowUp, Info } from 'lucide-react';
import { useEffect, useMemo, useRef } from 'react';
import {
  COUNTRY_MAX_GUESSES,
  evaluateCountryGuess,
  getActiveCountryCategories,
  getCountryFlagUrl,
} from '../../core/countries';
import type { CellComparison, Verdict } from '../../core/types';
import { useI18n } from '../../i18n';
import { useCountryWordleStore } from './store';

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

function DesktopCell({ cell, delayMs }: { cell: CellComparison; delayMs: number }) {
  const { t } = useI18n();
  const isNumeric = cell.categoryId !== 'region';

  return (
    <div
      style={{ animationDelay: `${delayMs}ms` }}
      className={`animate-tile rounded-xl border-b-3 px-3 py-2.5 min-h-[82px] flex flex-col items-center justify-center text-center shadow-2xs ${VERDICT_STYLES[cell.verdict]}`}
    >
      <div className="flex items-center justify-center gap-1.5">
        <span
          className={
            isNumeric
              ? 'text-lg font-extrabold leading-tight tracking-tight'
              : 'text-[13px] font-bold leading-snug line-clamp-2'
          }
        >
          {cell.primaryText}
        </span>
        {cell.direction === 'up' && (
          <ArrowUp
            className="w-5 h-5 stroke-[2.75] shrink-0"
            aria-label={t('comparison.higherAria')}
          />
        )}
        {cell.direction === 'down' && (
          <ArrowDown
            className="w-5 h-5 stroke-[2.75] shrink-0"
            aria-label={t('comparison.lowerAria')}
          />
        )}
      </div>

      {cell.secondaryText && (
        <span
          className={`mt-1.5 text-[11px] font-bold px-2 py-0.5 rounded-full leading-tight ${SUBTEXT_STYLES[cell.verdict]}`}
        >
          {cell.secondaryText}
        </span>
      )}
    </div>
  );
}

function MobileCell({
  cell,
  label,
  delayMs,
}: {
  cell: CellComparison;
  label: string;
  delayMs: number;
}) {
  const { t } = useI18n();
  const isNumeric = cell.categoryId !== 'region';

  return (
    <div
      style={{ animationDelay: `${delayMs}ms` }}
      className={`animate-tile rounded-xl border-b-3 px-2.5 py-2 min-h-[68px] flex flex-col items-center justify-center text-center shadow-2xs ${VERDICT_STYLES[cell.verdict]}`}
    >
      <span className="text-[10px] font-bold uppercase tracking-wider opacity-80 leading-none mb-1">
        {label}
      </span>

      <div className="flex items-center justify-center gap-1">
        <span
          className={
            isNumeric
              ? 'text-base font-extrabold leading-tight tracking-tight'
              : 'text-xs font-bold leading-snug line-clamp-2'
          }
        >
          {cell.primaryText}
        </span>
        {cell.direction === 'up' && (
          <ArrowUp
            className="w-4 h-4 stroke-[2.75] shrink-0"
            aria-label={t('comparison.higherAria')}
          />
        )}
        {cell.direction === 'down' && (
          <ArrowDown
            className="w-4 h-4 stroke-[2.75] shrink-0"
            aria-label={t('comparison.lowerAria')}
          />
        )}
      </div>

      {cell.secondaryText && (
        <span
          className={`mt-1 text-[10px] font-bold px-1.5 py-0.5 rounded-full leading-tight ${SUBTEXT_STYLES[cell.verdict]}`}
        >
          {cell.secondaryText}
        </span>
      )}
    </div>
  );
}

export function CountryComparisonBoard() {
  const { locale, t, getCountryName } = useI18n();
  const { guesses, target, status } = useCountryWordleStore();
  const categories = useMemo(() => getActiveCountryCategories(locale), [locale]);
  const localizedGuesses = useMemo(
    () => guesses.map((g) => evaluateCountryGuess(g.country, target, categories, locale)),
    [guesses, target, categories, locale],
  );
  const categoryLabels = useMemo(
    () => Object.fromEntries(categories.map((c) => [c.id, c.label])),
    [categories],
  );

  const remainingSlots = Math.max(0, COUNTRY_MAX_GUESSES - guesses.length);
  const latestMobileCardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (guesses.length === 0 || status !== 'playing') return;
    if (typeof window !== 'undefined' && window.innerWidth < 768) {
      latestMobileCardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [guesses.length, status]);

  return (
    <div className="w-full max-w-[1120px] mx-auto">
      {/* Desktop / Tablet Board */}
      <div className="hidden md:block">
        <div className="w-full space-y-2.5">
          {/* Header Row */}
          <div className="grid grid-cols-[190px_repeat(4,minmax(0,1fr))] gap-2.5 px-1">
            <div className="text-xs font-bold uppercase tracking-wider text-[#6b6359] flex items-center pl-2">
              {t('countryWordle.board.countryHeader')}
            </div>
            {categories.map((cat) => (
              <div
                key={cat.id}
                className="group relative flex items-center justify-center gap-1 text-xs font-bold uppercase tracking-wider text-[#595248] py-1.5"
              >
                <span>{cat.label}</span>
                <Info className="w-3.5 h-3.5 text-[#9a9083] cursor-help shrink-0" />
                <div className="pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity absolute bottom-full mb-2 left-1/2 -translate-x-1/2 w-60 bg-[#22201d] text-[#fffdf9] text-[11px] font-normal normal-case tracking-normal p-2.5 rounded-lg shadow-xl z-40 leading-relaxed text-center">
                  {cat.description}
                </div>
              </div>
            ))}
          </div>

          {/* Submitted Guesses */}
          {localizedGuesses.map((record, rowIdx) => {
            const countryName = getCountryName(record.country.code);
            return (
              <div
                key={record.country.code}
                className="grid grid-cols-[190px_repeat(4,minmax(0,1fr))] gap-2.5 items-stretch"
              >
                <div
                  className={`rounded-xl border px-3 py-2 flex items-center gap-2.5 bg-[#fffdf9] shadow-2xs ${
                    record.isCorrectCountry
                      ? 'border-[#2d7a4d] ring-2 ring-[#2d7a4d]/30'
                      : 'border-[#dfd5c2]'
                  }`}
                >
                  <img
                    src={getCountryFlagUrl(record.country.code)}
                    alt={countryName}
                    className="w-11 h-8 object-cover rounded-sm border border-[#dfd5c2] shadow-2xs shrink-0 bg-[#f6f1e7]"
                  />
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-[#22201d] leading-tight line-clamp-2">
                      {countryName}
                    </div>
                    <div className="text-[10px] font-semibold text-[#8a8073] mt-0.5">
                      {t('countryWordle.board.guessNumber', { index: rowIdx + 1 })}
                    </div>
                  </div>
                </div>

                {record.cells.map((cell, cellIdx) => (
                  <DesktopCell key={cell.categoryId} cell={cell} delayMs={cellIdx * 70} />
                ))}
              </div>
            );
          })}

          {/* Empty Remaining Slots */}
          {status === 'playing' &&
            Array.from({ length: remainingSlots }).map((_, idx) => (
              <div
                key={`empty-${idx}`}
                className="grid grid-cols-[190px_repeat(4,minmax(0,1fr))] gap-2.5"
              >
                <div className="rounded-xl border border-dashed border-[#d9ceb8] bg-[#fbf7ef]/60 min-h-[70px] flex items-center justify-center text-xs font-semibold text-[#b2a796]">
                  {t('countryWordle.board.guessSlot', { index: guesses.length + idx + 1 })}
                </div>
                {categories.map((cat) => (
                  <div
                    key={cat.id}
                    className="rounded-xl border border-dashed border-[#dfd5c2] bg-[#fbf7ef]/40 min-h-[70px]"
                  />
                ))}
              </div>
            ))}
        </div>
      </div>

      {/* Mobile Board */}
      <div className="md:hidden space-y-2.5">
        {localizedGuesses.length === 0 && status === 'playing' && (
          <div className="rounded-2xl border border-dashed border-[#cfc3ac] bg-[#fbf7ef]/80 px-4 py-6 text-center space-y-1.5">
            <p className="text-sm font-bold text-[#4f4940]">
              {t('countryWordle.board.mobileEmptyTitle')}
            </p>
            <p className="text-xs text-[#7c7366] leading-relaxed">
              {t('countryWordle.board.mobileEmptySubtitle', { max: COUNTRY_MAX_GUESSES })}
            </p>
          </div>
        )}

        {localizedGuesses.map((record, rowIdx) => {
          const isLatest = rowIdx === localizedGuesses.length - 1;
          const countryName = getCountryName(record.country.code);
          return (
            <div
              key={record.country.code}
              ref={isLatest ? latestMobileCardRef : undefined}
              className={`rounded-2xl border bg-[#fffdf9] p-3 shadow-xs space-y-2.5 ${
                record.isCorrectCountry
                  ? 'border-[#2d7a4d] ring-2 ring-[#2d7a4d]/25'
                  : 'border-[#dfd5c2]'
              }`}
            >
              <div className="flex items-center justify-between gap-2.5">
                <div className="flex items-center gap-2.5 min-w-0">
                  <img
                    src={getCountryFlagUrl(record.country.code)}
                    alt={countryName}
                    className="w-10 h-7 object-cover rounded-sm border border-[#dfd5c2] shadow-2xs shrink-0 bg-[#f6f1e7]"
                  />
                  <div className="font-bold text-sm text-[#22201d] truncate">{countryName}</div>
                </div>
                <span className="shrink-0 text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#ede5d5] text-[#595248]">
                  #{rowIdx + 1}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-1.5">
                {record.cells.map((cell, cellIdx) => (
                  <MobileCell
                    key={cell.categoryId}
                    cell={cell}
                    label={categoryLabels[cell.categoryId] ?? cell.categoryId}
                    delayMs={cellIdx * 60}
                  />
                ))}
              </div>
            </div>
          );
        })}

        {status === 'playing' && remainingSlots > 0 && localizedGuesses.length > 0 && (
          <div className="flex items-center justify-between px-3 py-2 rounded-xl border border-dashed border-[#d9ceb8] bg-[#fbf7ef]/60 text-xs font-semibold text-[#8a8073]">
            <span>{t('countryWordle.board.remainingLabel')}</span>
            <div className="flex items-center gap-1.5">
              {Array.from({ length: COUNTRY_MAX_GUESSES }).map((_, idx) => (
                <span
                  key={idx}
                  className={`w-2 h-2 rounded-full ${
                    idx < guesses.length ? 'bg-[#22201d]' : 'bg-[#d9ceb8]'
                  }`}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
