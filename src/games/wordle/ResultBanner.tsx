import { RotateCcw, Share2, SlidersHorizontal, Trophy, XCircle } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { DailyCountdown } from '../../components/DailyCountdown';
import { useGameModeStore } from '../../core/gameMode';
import { useI18n } from '../../i18n';
import { ShareResultModal } from './ShareResultModal';
import { useWordleStore } from './store';

export function ResultBanner({ className = '' }: { className?: string }) {
  const { t, getCountryName } = useI18n();
  const { status, target, guesses, activeMode, activeDailyDate, startNewGame } = useWordleStore();
  const mode = useGameModeStore((s) => s.mode);
  const [shareOpen, setShareOpen] = useState(false);
  const bannerRef = useRef<HTMLDivElement>(null);
  const prevStatusRef = useRef(status);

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

  const won = status === 'won';
  const targetName = getCountryName(target.code);
  const titleText = won
    ? t('wordle.result.wonTitle', { count: guesses.length, country: targetName })
    : t('wordle.result.lostTitle', { country: targetName });

  return (
    <>
      <div
        ref={bannerRef}
        className={`rounded-2xl border-2 p-4 sm:p-5 shadow-sm flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 sm:gap-5 ${
          won ? 'bg-[#eaf6ee] border-[#2d7a4d]' : 'bg-[#fdf1ee] border-[#c44932]'
        } ${className}`}
      >
        <div className="flex items-center gap-3.5 sm:gap-5">
          <img
            src={target.image}
            alt={targetName}
            className="w-16 h-12 sm:w-24 sm:h-18 object-cover rounded-xl border border-[#cfc3ac] shadow-xs bg-white shrink-0"
          />
          <div className="flex items-center gap-2">
            {won ? (
              <Trophy className="w-5 h-5 text-[#2d7a4d] shrink-0" />
            ) : (
              <XCircle className="w-5 h-5 text-[#c44932] shrink-0" />
            )}
            <h3 className="font-display text-lg sm:text-xl font-bold text-[#22201d] leading-snug">
              {titleText}
            </h3>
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
              className="px-4 py-2.5 rounded-xl bg-[#22201d] hover:bg-[#383530] text-[#fffdf9] text-sm font-semibold flex items-center justify-center gap-2 shadow-xs transition-all cursor-pointer active:scale-[0.98]"
            >
              <RotateCcw className="w-4 h-4" />
              {t('wordle.result.startNewGame')}
            </button>
          )}

          {import.meta.env.DEV && (
            <Link
              to={`/review?q=${target.code}`}
              className="px-3.5 py-2.5 rounded-xl bg-[#fffdf9] hover:bg-[#ede5d5] border border-[#cfc3ac] text-xs font-bold text-[#4f4940] flex items-center justify-center gap-1.5 transition-colors shrink-0"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              {t('wordle.result.editTags')}
            </Link>
          )}
        </div>
      </div>

      <ShareResultModal
        open={shareOpen}
        onClose={() => setShareOpen(false)}
        guesses={guesses}
        target={target}
        status={status}
        mode={activeMode}
        dailyDate={activeDailyDate}
      />
    </>
  );
}
