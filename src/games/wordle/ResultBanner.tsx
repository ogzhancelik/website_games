import { RotateCcw, SlidersHorizontal, Trophy, XCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useI18n } from '../../i18n';
import { useWordleStore } from './store';

export function ResultBanner() {
  const {
    t,
    getCountryName,
    getColorLabel,
    getContinentLabel,
    getSubregionLabel,
    getSymbolLabel,
    formatLayouts,
  } = useI18n();
  const { status, target, guesses, startNewGame } = useWordleStore();

  if (status === 'playing') return null;

  const won = status === 'won';
  const targetName = getCountryName(target.code);
  const titleText = won
    ? t('wordle.result.wonTitle', { count: guesses.length, country: targetName })
    : t('wordle.result.lostTitle', { country: targetName });

  return (
    <div
      className={`rounded-2xl border-2 p-4 sm:p-5 shadow-sm flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 sm:gap-5 ${
        won ? 'bg-[#eaf6ee] border-[#2d7a4d]' : 'bg-[#fdf1ee] border-[#c44932]'
      }`}
    >
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3.5 sm:gap-5">
        <div className="flex items-center gap-3.5 sm:contents">
          <img
            src={target.image}
            alt={targetName}
            className="w-16 h-12 sm:w-24 sm:h-18 object-cover rounded-xl border border-[#cfc3ac] shadow-xs bg-white shrink-0"
          />
          <div className="flex items-center gap-2 sm:hidden">
            {won ? (
              <Trophy className="w-5 h-5 text-[#2d7a4d] shrink-0" />
            ) : (
              <XCircle className="w-5 h-5 text-[#c44932] shrink-0" />
            )}
            <h3 className="font-display text-lg font-bold text-[#22201d] leading-snug">
              {titleText}
            </h3>
          </div>
        </div>
        <div>
          <div className="hidden sm:flex items-center gap-2">
            {won ? (
              <Trophy className="w-5 h-5 text-[#2d7a4d] shrink-0" />
            ) : (
              <XCircle className="w-5 h-5 text-[#c44932] shrink-0" />
            )}
            <h3 className="font-display text-xl font-bold text-[#22201d]">{titleText}</h3>
          </div>
          <div className="sm:mt-1.5 flex flex-wrap items-center gap-x-2.5 sm:gap-x-3 gap-y-1 text-xs text-[#4f4940] font-medium">
            <span>
              <strong>{t('wordle.result.regionLabel')}</strong>{' '}
              {getSubregionLabel(target.subregion)} ({getContinentLabel(target.continent)})
            </span>
            <span className="text-[#b8ad9b]">•</span>
            <span>
              <strong>{t('wordle.result.colorsLabel', { count: target.colors.length })}</strong>{' '}
              {target.colors.map((c) => getColorLabel(c)).join(', ')}
            </span>
            <span className="text-[#b8ad9b]">•</span>
            <span>
              <strong>{t('wordle.result.layoutLabel')}</strong> {formatLayouts(target.layouts)}
            </span>
            <span className="text-[#b8ad9b]">•</span>
            <span>
              <strong>{t('wordle.result.symbolLabel', { count: target.symbolCount })}</strong>{' '}
              {target.symbols.length === 0
                ? t('comparison.none')
                : target.symbols.map((s) => getSymbolLabel(s)).join(', ')}
            </span>
          </div>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-2.5 shrink-0">
        {import.meta.env.DEV && (
          <Link
            to={`/review?q=${target.code}`}
            className="px-3.5 py-2.5 rounded-xl bg-[#fffdf9] hover:bg-[#ede5d5] border border-[#cfc3ac] text-xs font-bold text-[#4f4940] flex items-center justify-center gap-1.5 transition-colors"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            {t('wordle.result.editTags')}
          </Link>
        )}
        <button
          type="button"
          onClick={() => startNewGame()}
          className="px-5 py-2.5 rounded-xl bg-[#22201d] hover:bg-[#383530] text-[#fffdf9] text-sm font-bold flex items-center justify-center gap-2 shadow-xs transition-all cursor-pointer active:scale-[0.98]"
        >
          <RotateCcw className="w-4 h-4" />
          {t('wordle.result.startNewGame')}
        </button>
      </div>
    </div>
  );
}
