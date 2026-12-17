import { ArrowRight, RotateCcw, Share2, Trophy } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { DailyCountdown } from '../../components/DailyCountdown';
import { ShareResultModal } from '../../components/ShareResultModal';
import { getSharedFeatures } from '../../core/flagChain';
import { useGameModeStore } from '../../core/gameMode';
import { useI18n } from '../../i18n';
import { FeatureBadges } from './FeatureBadges';
import { buildChainShareText, getChainShareUrl } from './share';
import { useChainStore } from './store';

export function ChainResultBanner({ className = '' }: { className?: string }) {
  const { t, getCountryName } = useI18n();
  const {
    start,
    target,
    steps,
    optimalPath,
    status,
    activeMode,
    activeDailyDate,
    startNewGame,
  } = useChainStore();
  const mode = useGameModeStore((s) => s.mode);
  const [shareOpen, setShareOpen] = useState(false);
  const bannerRef = useRef<HTMLElement>(null);
  const prevStatusRef = useRef(status);

  const movesCount = steps.filter((s) => !s.autoCompleted).length;
  const optimalMoves = Math.max(1, optimalPath.length - 2);

  const { spoilerFreeText, withSpoilersText } = useMemo(() => {
    if (status === 'playing') {
      return { spoilerFreeText: '', withSpoilersText: '' };
    }
    const common = {
      start,
      target,
      steps,
      optimalPath,
      status,
      mode: activeMode,
      dailyDate: activeDailyDate,
      gameTitle: t('nav.game2'),
      endlessLabel: t('wordle.share.endlessLabel'),
      movesLabel: t('chain.moves', { count: movesCount }),
      getCountryName,
      shareUrl: getChainShareUrl(),
    };
    return {
      spoilerFreeText: buildChainShareText({ ...common, includeSpoilers: false }),
      withSpoilersText: buildChainShareText({ ...common, includeSpoilers: true }),
    };
  }, [
    start,
    target,
    steps,
    optimalPath,
    status,
    activeMode,
    activeDailyDate,
    movesCount,
    t,
    getCountryName,
  ]);

  useEffect(() => {
    const prevStatus = prevStatusRef.current;
    prevStatusRef.current = status;

    if (
      prevStatus === 'playing' &&
      status !== 'playing' &&
      typeof window !== 'undefined' &&
      window.matchMedia('(max-width: 1023px)').matches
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

  const isWon = status === 'won';
  const isOptimal = isWon && movesCount <= optimalMoves;

  return (
    <>
      <section
      ref={bannerRef}
      className={`max-w-2xl mx-auto w-full rounded-2xl border p-5 shadow-sm animate-tile space-y-4 ${
        isWon ? 'bg-[#eef7f1] border-[#b7dec5]' : 'bg-[#fbf4eb] border-[#e2c9a6]'
      } ${className}`}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
              isWon ? 'bg-[#2d7a4d] text-white' : 'bg-[#de9e24] text-[#1f180c]'
            }`}
          >
            <Trophy className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-display text-xl font-bold text-[#22201d]">
              {isWon
                ? isOptimal
                  ? t('chain.result.perfectTitle', { count: movesCount })
                  : t('chain.result.wonTitle', { count: movesCount })
                : t('chain.result.gaveUpTitle')}
            </h2>
            <p className="text-sm text-[#595248] mt-0.5">
              {t('chain.result.shortestSummaryPrefix')}
              <strong>{getCountryName(start.code)}</strong> →{' '}
              <strong>{getCountryName(target.code)}</strong>
              {t('chain.result.shortestSummaryMid')}
              <strong>{t('chain.result.shortestSummaryStrong', { count: optimalMoves })}</strong>
              {t('chain.result.shortestSummarySuffix')}
            </p>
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
              className="px-4 py-2.5 rounded-xl bg-[#22201d] hover:bg-[#383530] text-[#fffdf9] text-sm font-semibold flex items-center justify-center gap-2 shrink-0 cursor-pointer transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              {t('nav.newGame')}
            </button>
          )}
        </div>
      </div>

      {/* Show an example optimal path when the user gave up or took more than optimal steps */}
      {(!isWon || !isOptimal) && optimalPath.length >= 2 && (
        <div className="bg-[#fffdf9] border border-[#dfd5c2] rounded-xl p-3.5 space-y-2.5">
          <div className="text-xs font-bold uppercase tracking-wider text-[#6b6359]">
            {t('chain.result.exampleChainHeader', { count: optimalMoves })}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {optimalPath.map((flag, i) => {
              const prev = i > 0 ? optimalPath[i - 1] : null;
              const shared = prev ? getSharedFeatures(prev, flag) : null;
              const flagName = getCountryName(flag.code);
              return (
                <div key={flag.code} className="flex items-center gap-2">
                  {shared && (
                    <div className="flex items-center gap-1.5 px-2 py-1 rounded-lg bg-[#f6f1e7] border border-[#dfd5c2]">
                      <ArrowRight className="w-3.5 h-3.5 text-[#8a8073]" />
                      <FeatureBadges
                        colors={shared.colors}
                        layouts={shared.layouts}
                        symbols={shared.symbols}
                        compact
                      />
                    </div>
                  )}
                  <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-[#fbf7ef] border border-[#dfd5c2]">
                    <img
                      src={flag.image}
                      alt={flagName}
                      className="w-7 aspect-[4/3] object-cover rounded-xs border border-[#dfd5c2]"
                    />
                    <span className="text-xs font-bold text-[#22201d]">{flagName}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
      </section>

      <ShareResultModal
        open={shareOpen}
        onClose={() => setShareOpen(false)}
        spoilerFreeText={spoilerFreeText}
        withSpoilersText={withSpoilersText}
        spoilerFreeHint={t('chain.share.spoilerFreeHint')}
        withSpoilersHint={t('chain.share.withSpoilersHint')}
      />
    </>
  );
}
