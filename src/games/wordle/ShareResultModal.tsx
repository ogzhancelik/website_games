import { Check, Copy, Eye, EyeOff, Share2, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import type { GameMode } from '../../core/gameMode';
import type { Flag, GuessRecord } from '../../core/types';
import { useI18n } from '../../i18n';
import {
  buildWordleShareText,
  copyTextToClipboard,
  getPublicShareUrl,
} from './share';
import type { GameStatus } from './store';

interface ShareResultModalProps {
  open: boolean;
  onClose: () => void;
  guesses: GuessRecord[];
  target: Flag;
  status: Exclude<GameStatus, 'playing'>;
  mode: GameMode;
  dailyDate: string | null;
}

export function ShareResultModal({
  open,
  onClose,
  guesses,
  target,
  status,
  mode,
  dailyDate,
}: ShareResultModalProps) {
  const { t, getCountryName } = useI18n();
  const [includeSpoilers, setIncludeSpoilers] = useState(false);
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'error'>('idle');

  const shareText = useMemo(
    () =>
      buildWordleShareText({
        guesses,
        target,
        status,
        mode,
        dailyDate,
        includeSpoilers,
        endlessLabel: t('wordle.share.endlessLabel'),
        getCountryName,
        shareUrl: getPublicShareUrl(),
      }),
    [guesses, target, status, mode, dailyDate, includeSpoilers, t, getCountryName],
  );

  useEffect(() => {
    if (!open) {
      setCopyState('idle');
      return;
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  useEffect(() => {
    setCopyState('idle');
  }, [includeSpoilers]);

  useEffect(() => {
    if (copyState !== 'copied') return;
    const timer = window.setTimeout(() => setCopyState('idle'), 2000);
    return () => window.clearTimeout(timer);
  }, [copyState]);

  if (!open) return null;

  async function handleCopy() {
    const ok = await copyTextToClipboard(shareText);
    setCopyState(ok ? 'copied' : 'error');
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="share-result-modal-title"
    >
      <div
        className="bg-[#fffdf9] border border-[#cfc3ac] rounded-2xl max-w-md w-full max-h-[90dvh] overflow-y-auto overscroll-contain p-4 sm:p-5 shadow-2xl space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#ece4d4] pb-3">
          <div className="flex items-center gap-2">
            <Share2 className="w-5 h-5 text-[#2d7a4d]" />
            <h2
              id="share-result-modal-title"
              className="font-display text-lg sm:text-xl font-bold text-[#22201d]"
            >
              {t('wordle.share.modalTitle')}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t('wordle.share.closeAria')}
            className="p-1.5 rounded-lg hover:bg-[#ede5d5] text-[#6b6359] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Spoiler toggle */}
        <div className="space-y-2">
          <div
            className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[#efe8da] border border-[#dfd5c2]"
            role="radiogroup"
            aria-label={t('wordle.share.modalTitle')}
          >
            <button
              type="button"
              role="radio"
              aria-checked={!includeSpoilers}
              onClick={() => setIncludeSpoilers(false)}
              className={`px-3 py-2 rounded-lg text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                !includeSpoilers
                  ? 'bg-[#22201d] text-[#fffdf9] shadow-xs'
                  : 'text-[#595248] hover:text-[#22201d]'
              }`}
            >
              <EyeOff className="w-4 h-4 shrink-0" />
              {t('wordle.share.spoilerFree')}
            </button>
            <button
              type="button"
              role="radio"
              aria-checked={includeSpoilers}
              onClick={() => setIncludeSpoilers(true)}
              className={`px-3 py-2 rounded-lg text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                includeSpoilers
                  ? 'bg-[#22201d] text-[#fffdf9] shadow-xs'
                  : 'text-[#595248] hover:text-[#22201d]'
              }`}
            >
              <Eye className="w-4 h-4 shrink-0" />
              {t('wordle.share.withSpoilers')}
            </button>
          </div>
          <p className="text-xs text-[#6b6359]">
            {includeSpoilers
              ? t('wordle.share.withSpoilersHint')
              : t('wordle.share.spoilerFreeHint')}
          </p>
        </div>

        {/* Live text preview */}
        <pre className="rounded-xl bg-[#f6f1e7] border border-[#dfd5c2] p-3.5 text-sm leading-relaxed text-[#22201d] font-sans whitespace-pre-wrap select-all overflow-x-auto">
          {shareText}
        </pre>

        {copyState === 'error' && (
          <p className="text-xs font-medium text-[#c44932]">{t('wordle.share.copyFailed')}</p>
        )}

        <button
          type="button"
          onClick={handleCopy}
          className={`w-full px-4 py-2.5 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 shadow-xs transition-all cursor-pointer active:scale-[0.98] ${
            copyState === 'copied'
              ? 'bg-[#2d7a4d] hover:bg-[#25663f] text-white'
              : 'bg-[#22201d] hover:bg-[#383530] text-[#fffdf9]'
          }`}
        >
          {copyState === 'copied' ? (
            <>
              <Check className="w-4 h-4" />
              {t('wordle.share.copied')}
            </>
          ) : (
            <>
              <Copy className="w-4 h-4" />
              {t('wordle.share.copyButton')}
            </>
          )}
        </button>
      </div>
    </div>
  );
}
