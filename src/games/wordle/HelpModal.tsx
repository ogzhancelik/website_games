import { Play, X } from 'lucide-react';
import { MAX_GUESSES } from '../../core/config';
import { useI18n } from '../../i18n';

interface HelpModalProps {
  open: boolean;
  onClose: () => void;
  onOpenDemo?: () => void;
}

export function HelpModal({ open, onClose, onOpenDemo }: HelpModalProps) {
  const { t } = useI18n();

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-4"
      onClick={onClose}
    >
      <div
        className="bg-[#fffdf9] border border-[#cfc3ac] rounded-2xl max-w-2xl w-full max-h-[90dvh] overflow-y-auto overscroll-contain p-4 sm:p-6 shadow-2xl space-y-3.5 sm:space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#ece4d4] pb-3">
          <h2 className="font-display text-lg sm:text-xl font-bold text-[#22201d]">
            {t('wordle.help.title')}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t('wordle.help.closeAria')}
            className="p-1.5 rounded-lg hover:bg-[#ede5d5] text-[#6b6359] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-sm text-[#4f4940] leading-relaxed">
          {t('wordle.help.introPrefix')}
          <strong>{t('wordle.help.introStrong', { max: MAX_GUESSES })}</strong>
          {t('wordle.help.introSuffix')}
        </p>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-2.5 text-xs">
          <div className="rounded-xl bg-[#2d7a4d] text-white p-2.5 sm:p-3">
            <div className="font-bold text-sm mb-0.5">{t('wordle.help.greenTitle')}</div>
            {t('wordle.help.greenDesc')}
          </div>
          <div className="rounded-xl bg-[#de9e24] text-[#1f180c] p-2.5 sm:p-3">
            <div className="font-bold text-sm mb-0.5">{t('wordle.help.yellowTitle')}</div>
            {t('wordle.help.yellowDescPrefix')}
            <strong>{t('wordle.help.yellowDescStrong')}</strong>
            {t('wordle.help.yellowDescSuffix')}
          </div>
          <div className="rounded-xl bg-[#c44932] text-white p-2.5 sm:p-3">
            <div className="font-bold text-sm mb-0.5">{t('wordle.help.redTitle')}</div>
            {t('wordle.help.redDesc')}
          </div>
          <div className="rounded-xl bg-[#7c766e] text-white p-2.5 sm:p-3">
            <div className="font-bold text-sm mb-0.5">{t('wordle.help.grayTitle')}</div>
            {t('wordle.help.grayDesc')}
          </div>
        </div>

        <ul className="text-xs text-[#4f4940] space-y-2 bg-[#f6f1e7] border border-[#dfd5c2] rounded-xl p-3.5 sm:p-4">
          <li>
            <strong>{t('wordle.help.ruleCoatTitle')}</strong>
            {t('wordle.help.ruleCoatPrefix')}
            <em>{t('wordle.help.ruleCoatEm')}</em>
            {t('wordle.help.ruleCoatSuffix')}
          </li>
          <li>
            <strong>{t('wordle.help.ruleArrowsTitle')}</strong>
            {t('wordle.help.ruleArrowsPrefix')}
            <strong>{t('wordle.help.ruleArrowsGreen')}</strong>
            {t('wordle.help.ruleArrowsMid')}
            <strong>{t('wordle.help.ruleArrowsGray')}</strong>
            {t('wordle.help.ruleArrowsSuffix')}
          </li>
          <li>
            <strong>{t('wordle.help.ruleLayoutTitle')}</strong>
            {t('wordle.help.ruleLayoutPrefix')}
            <strong>{t('wordle.help.ruleLayoutYellow')}</strong>
            {t('wordle.help.ruleLayoutSuffix')}
          </li>
        </ul>

        {onOpenDemo && (
          <div className="flex justify-end pt-1">
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenDemo();
              }}
              className="px-4 py-2 rounded-xl bg-[#22201d] hover:bg-[#383530] text-[#fffdf9] text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>{t('wordle.help.viewExampleGame')}</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
