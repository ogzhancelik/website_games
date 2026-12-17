import { ArrowDown, ArrowUp, Info } from 'lucide-react';
import { useEffect, useMemo, useRef } from 'react';
import { evaluateGuess, getActiveCategories } from '../../core/compare';
import { MAX_GUESSES } from '../../core/config';
import { COLOR_META } from '../../core/labels';
import type { CellComparison, Verdict } from '../../core/types';
import { useI18n } from '../../i18n';
import { useWordleStore } from './store';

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

function ComparisonCell({ cell, delayMs }: { cell: CellComparison; delayMs: number }) {
  const { t, getColorLabel } = useI18n();
  const isNumeric = cell.categoryId === 'colorCount' || cell.categoryId === 'symbolCount';

  return (
    <div
      style={{ animationDelay: `${delayMs}ms` }}
      className={`animate-tile rounded-xl border-b-3 px-2.5 py-2.5 min-h-[82px] flex flex-col items-center justify-center text-center shadow-2xs ${VERDICT_STYLES[cell.verdict]}`}
    >
      {cell.colorDots && cell.colorDots.length > 0 && (
        <div className="flex items-center justify-center gap-1 mb-1 flex-wrap">
          {cell.colorDots.map((c) => (
            <span
              key={c}
              title={getColorLabel(c)}
              style={{ backgroundColor: COLOR_META[c].hex }}
              className="w-3.5 h-3.5 rounded-full border border-black/30 shadow-2xs inline-block"
            />
          ))}
        </div>
      )}

      <div className="flex items-center justify-center gap-1">
        <span
          className={
            isNumeric
              ? 'text-2xl font-extrabold leading-none tracking-tight'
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

function MobileComparisonCell({
  cell,
  label,
  delayMs,
}: {
  cell: CellComparison;
  label: string;
  delayMs: number;
}) {
  const { t, getColorLabel } = useI18n();
  const isNumeric = cell.categoryId === 'colorCount' || cell.categoryId === 'symbolCount';

  return (
    <div
      style={{ animationDelay: `${delayMs}ms` }}
      className={`animate-tile rounded-xl border-b-3 px-2 py-2 min-h-[68px] flex flex-col items-center justify-center text-center shadow-2xs ${VERDICT_STYLES[cell.verdict]}`}
    >
      <span className="text-[10px] font-bold uppercase tracking-wider opacity-80 leading-none mb-1">
        {label}
      </span>

      {cell.colorDots && cell.colorDots.length > 0 && (
        <div className="flex items-center justify-center gap-1 mb-1 flex-wrap">
          {cell.colorDots.map((c) => (
            <span
              key={c}
              title={getColorLabel(c)}
              style={{ backgroundColor: COLOR_META[c].hex }}
              className="w-3 h-3 rounded-full border border-black/30 shadow-2xs inline-block"
            />
          ))}
        </div>
      )}

      <div className="flex items-center justify-center gap-1">
        <span
          className={
            isNumeric
              ? 'text-xl font-extrabold leading-none tracking-tight'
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

export function ComparisonBoard() {
  const { locale, t, getCountryName } = useI18n();
  const { guesses, target, status } = useWordleStore();
  const categories = useMemo(() => getActiveCategories(locale), [locale]);
  const localizedGuesses = useMemo(
    () => guesses.map((g) => evaluateGuess(g.flag, target, categories, locale)),
    [guesses, target, categories, locale],
  );
  const categoryLabels = useMemo(
    () => Object.fromEntries(categories.map((c) => [c.id, c.label])),
    [categories],
  );
  const emptyCount = Math.max(0, MAX_GUESSES - localizedGuesses.length);
  const latestMobileGuessRef = useRef<HTMLDivElement>(null);
  const prevGuessCountRef = useRef(localizedGuesses.length);

  useEffect(() => {
    const prevCount = prevGuessCountRef.current;
    prevGuessCountRef.current = localizedGuesses.length;

    if (
      status === 'playing' &&
      localizedGuesses.length > prevCount &&
      typeof window !== 'undefined' &&
      window.matchMedia('(max-width: 1023px)').matches
    ) {
      const timer = window.setTimeout(() => {
        latestMobileGuessRef.current?.scrollIntoView({
          behavior: 'smooth',
          block: 'center',
        });
      }, 80);
      return () => window.clearTimeout(timer);
    }
  }, [localizedGuesses.length, status]);

  return (
    <>
      {/* Mobile & Tablet Card Layout (< lg) */}
      <div className="lg:hidden space-y-3">
        {localizedGuesses.map((record, guessIdx) => {
          const isLast = guessIdx === localizedGuesses.length - 1;
          const countryName = getCountryName(record.flag.code);
          return (
            <div
              key={record.flag.code}
              ref={isLast ? latestMobileGuessRef : undefined}
              className="scroll-mt-32 sm:scroll-mt-36 md:scroll-mt-20 rounded-2xl bg-[#fffdf9] border border-[#dfd5c2] p-3 shadow-2xs space-y-2.5"
            >
              <div className="flex items-center justify-between gap-2.5">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="w-6 h-6 rounded-full bg-[#ede5d5] text-[#595248] text-xs font-bold flex items-center justify-center shrink-0">
                    {guessIdx + 1}
                  </span>
                  <img
                    src={record.flag.image}
                    alt={countryName}
                    className="w-10 aspect-[4/3] object-cover rounded-md border border-[#dfd5c2] shrink-0 bg-[#f6f1e7]"
                  />
                  <span className="font-bold text-sm text-[#22201d] truncate">{countryName}</span>
                </div>
                <span className="text-[11px] text-[#8a8073] uppercase font-semibold shrink-0">
                  {record.flag.code.toUpperCase()}
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {record.cells.map((cell, idx) => (
                  <MobileComparisonCell
                    key={cell.categoryId}
                    cell={cell}
                    label={categoryLabels[cell.categoryId] ?? cell.categoryId}
                    delayMs={idx * 45}
                  />
                ))}
              </div>

              {record.allAttributesMatch && !record.isCorrectCountry && (
                <div className="text-xs font-semibold text-[#8c5e0b] bg-[#faeccd] border border-[#e5c98b] rounded-lg px-3 py-1.5 text-center">
                  {t('wordle.board.twinFlagNotice')}
                </div>
              )}
            </div>
          );
        })}

        {status === 'playing' && emptyCount > 0 && (
          <div className="rounded-2xl border border-dashed border-[#d8ccb6] bg-[#efe8da]/50 p-3.5 text-center space-y-2">
            {localizedGuesses.length === 0 ? (
              <>
                <p className="text-xs font-semibold text-[#595248]">
                  {t('wordle.board.emptyPrompt', { max: MAX_GUESSES })}
                </p>
                <div className="flex flex-wrap items-center justify-center gap-1.5">
                  {categories.map((cat) => (
                    <span
                      key={cat.id}
                      className="text-[11px] font-semibold px-2 py-0.5 rounded-lg bg-[#fffdf9]/80 border border-[#dfd5c2] text-[#6b6359]"
                    >
                      {cat.label}
                    </span>
                  ))}
                </div>
              </>
            ) : (
              <div className="flex items-center justify-between text-xs text-[#6b6359]">
                <span className="flex items-center gap-2 font-medium">
                  <span className="w-5 h-5 rounded-full bg-[#e5dccb] text-[#595248] text-[11px] font-bold flex items-center justify-center">
                    {localizedGuesses.length + 1}
                  </span>
                  {t('wordle.board.nextGuessWaiting')}
                </span>
                <span className="font-bold text-[#595248]">
                  {t('wordle.board.guessesLeft', { count: emptyCount })}
                </span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Desktop Table Layout (>= lg) */}
      <div className="hidden lg:block w-full overflow-x-auto pb-1">
        <div className="min-w-[980px]">
          {/* Column Headers */}
          <div className="grid grid-cols-[200px_repeat(6,minmax(0,1fr))] gap-2.5 px-1 pb-2.5">
            <div className="text-xs font-bold uppercase tracking-wider text-[#6b6359] pl-2">
              {t('wordle.board.guessedCountry')}
            </div>
            {categories.map((cat) => (
              <div
                key={cat.id}
                title={cat.description}
                className="group relative flex items-center justify-center gap-1 text-xs font-bold uppercase tracking-wider text-[#595248] text-center cursor-help"
              >
                <span>{cat.label}</span>
                <Info className="w-3.5 h-3.5 text-[#9a9083] group-hover:text-[#22201d] transition-colors shrink-0" />
              </div>
            ))}
          </div>

          {/* Rows */}
          <div className="space-y-2.5">
            {localizedGuesses.map((record) => {
              const countryName = getCountryName(record.flag.code);
              return (
                <div key={record.flag.code} className="space-y-1">
                  <div className="grid grid-cols-[200px_repeat(6,minmax(0,1fr))] gap-2.5 items-stretch">
                    {/* Country Identity Card */}
                    <div className="rounded-xl bg-[#fffdf9] border border-[#dfd5c2] px-3 py-2 flex items-center gap-3 shadow-2xs">
                      <img
                        src={record.flag.image}
                        alt={countryName}
                        className="w-12 h-9 object-cover rounded-md border border-[#dfd5c2] shrink-0 bg-[#f6f1e7]"
                      />
                      <div className="min-w-0">
                        <div className="font-bold text-sm text-[#22201d] leading-tight truncate">
                          {countryName}
                        </div>
                        <div className="text-[11px] text-[#8a8073] uppercase font-semibold mt-0.5">
                          {record.flag.code.toUpperCase()}
                        </div>
                      </div>
                    </div>

                    {/* 6 Category Verdict Cells */}
                    {record.cells.map((cell, idx) => (
                      <ComparisonCell
                        key={cell.categoryId}
                        cell={cell}
                        delayMs={idx * 55}
                      />
                    ))}
                  </div>

                  {record.allAttributesMatch && !record.isCorrectCountry && (
                    <div className="text-xs font-semibold text-[#8c5e0b] bg-[#faeccd] border border-[#e5c98b] rounded-lg px-3 py-1.5 text-center">
                      {t('wordle.board.twinFlagNotice')}
                    </div>
                  )}
                </div>
              );
            })}

            {/* Remaining Empty Slots */}
            {Array.from({ length: emptyCount }).map((_, idx) => {
              const rowNum = localizedGuesses.length + idx + 1;
              return (
                <div
                  key={`empty-${rowNum}`}
                  className="grid grid-cols-[200px_repeat(6,minmax(0,1fr))] gap-2.5"
                >
                  <div className="rounded-xl border border-dashed border-[#d8ccb6] bg-[#efe8da]/45 h-[78px] px-4 flex items-center gap-3 text-[#9a9083]">
                    <span className="w-6 h-6 rounded-full bg-[#e5dccb] text-[#6b6359] text-xs font-bold flex items-center justify-center">
                      {rowNum}
                    </span>
                    <span className="text-xs font-medium">{t('wordle.board.waitingForGuess')}</span>
                  </div>
                  {categories.map((cat) => (
                    <div
                      key={cat.id}
                      className="rounded-xl border border-dashed border-[#dfd5c2] bg-[#efe8da]/35 h-[78px]"
                    />
                  ))}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </>
  );
}
