import { RotateCcw, Share2, Trophy, XCircle } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { DailyCountdown } from '../../components/DailyCountdown';
import { ShareResultModal } from '../../components/ShareResultModal';
import {
  formatArea,
  formatGdpPerCapita,
  formatPopulation,
  getCountryFlagUrl,
} from '../../core/countries';
import { useGameModeStore } from '../../core/gameMode';
import { useI18n } from '../../i18n';
import { buildCountryWordleShareText, getCountryWordleShareUrl } from './share';
import { useCountryWordleStore } from './store';

export function CountryResultBanner({ className = '' }: { className?: string }) {
  const { locale, t, getCountryName, getContinentLabel, getSubregionLabel } = useI18n();
  const { status, target, guesses, activeMode, activeDailyDate, startNewGame } =
    useCountryWordleStore();
  const mode = useGameModeStore((s) => s.mode);
  const [shareOpen, setShareOpen] = useState(false);
  const bannerRef = useRef<HTMLDivElement>(null);
  const prevStatusRef = useRef(status);

  const { spoilerFreeText, withSpoilersText } = useMemo(() => {
    if (status === 'playing') {
      return { spoilerFreeText: '', withSpoilersText: '' };
    }
    const common = {
      guesses,
      target,
      status,
      mode: activeMode,
      dailyDate: activeDailyDate,
      gameTitle: t('nav.game3'),
      endlessLabel: t('wordle.share.endlessLabel'),
      getCountryName,
      shareUrl: getCountryWordleShareUrl(),
    };
    return {
      spoilerFreeText: buildCountryWordleShareText({ ...common, includeSpoilers: false }),
      withSpoilersText: buildCountryWordleShareText({ ...common, includeSpoilers: true }),
    };
  }, [guesses, target, status, activeMode, activeDailyDate, t, getCountryName]);

  useEffect(() => {
    const prevStatus = prevStatusRef.current;
    prevStatusRef.current = status;

    if (
      prevStatus === 'playing' &&
      status !== 'playing' &&
      typeof window !== 'undefined' &&
      window.matchMedia('(max-width: 767px)').matches
    ) {
      const timer = window.setTimeout(() => {
        bannerRef.current?.scrollIntoView({
          behavior: 'smooth',
          block: 'center',
        });
      }, 100);
      return () => window.clearTimeout(timer);
    }
  }, [status]);

  if (status === 'playing') return null;

  const won = status === 'won';
  const targetName = getCountryName(target.code);
  const titleText = won
    ? t('countryWordle.result.wonTitle', { count: guesses.length, country: targetName })
    : t('countryWordle.result.lostTitle', { country: targetName });

  return (
    <>
      <div
        ref={bannerRef}
      className={`w-full max-w-[1120px] mx-auto rounded-2xl border-2 p-4 sm:p-5 shadow-sm flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 sm:gap-5 ${
        won ? 'bg-[#eaf6ee] border-[#2d7a4d]' : 'bg-[#fdf1ee] border-[#c44932]'
      } ${className}`}
    >
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3.5 sm:gap-5">
        <div className="flex items-center gap-3.5 sm:contents">
          <img
            src={getCountryFlagUrl(target.code)}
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
              <strong>{t('countryWordle.result.regionLabel')}</strong>{' '}
              {getSubregionLabel(target.subregion)} ({getContinentLabel(target.continent)})
            </span>
            <span className="text-[#b8ad9b]">•</span>
            <span>
              <strong>{t('countryWordle.result.gdpLabel')}</strong>{' '}
              {formatGdpPerCapita(target.gdpPerCapita, locale)}
            </span>
            <span className="text-[#b8ad9b]">•</span>
            <span>
              <strong>{t('countryWordle.result.populationLabel')}</strong>{' '}
              {formatPopulation(target.population, locale)}
            </span>
            <span className="text-[#b8ad9b]">•</span>
            <span>
              <strong>{t('countryWordle.result.areaLabel')}</strong>{' '}
              {formatArea(target.area, locale)}
            </span>
          </div>
        </div>
      </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setShareOpen(true)}
            className="px-4 py-2.5 rounded-xl bg-[#2d7a4d] hover:bg-[#25663f] text-white text-sm font-semibold flex items-center justify-center gap-2 shadow-xs transition-all cursor-pointer active:scale-[0.98]"
          >
            <Share2 className="w-4 h-4" />
            {t('wordle.share.button')}
          </button>

          {mode === 'daily' ? (
            <DailyCountdown />
          ) : (
            <button
              type="button"
              onClick={() => startNewGame()}
              className="px-5 py-2.5 rounded-xl bg-[#22201d] hover:bg-[#383530] text-[#fffdf9] text-sm font-bold flex items-center justify-center gap-2 shadow-xs transition-all cursor-pointer active:scale-[0.98] shrink-0"
            >
              <RotateCcw className="w-4 h-4" />
              {t('countryWordle.result.startNewGame')}
            </button>
          )}
        </div>
      </div>

      <ShareResultModal
        open={shareOpen}
        onClose={() => setShareOpen(false)}
        spoilerFreeText={spoilerFreeText}
        withSpoilersText={withSpoilersText}
        spoilerFreeHint={t('countryWordle.share.spoilerFreeHint')}
        withSpoilersHint={t('countryWordle.share.withSpoilersHint')}
      />
    </>
  );
}
