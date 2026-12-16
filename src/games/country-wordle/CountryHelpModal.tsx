import { X } from 'lucide-react';
import { COUNTRY_MAX_GUESSES } from '../../core/countries';
import { useI18n } from '../../i18n';

interface CountryHelpModalProps {
  open: boolean;
  onClose: () => void;
}

export function CountryHelpModal({ open, onClose }: CountryHelpModalProps) {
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
            {t('countryWordle.help.title')}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t('countryWordle.help.closeAria')}
            className="p-1.5 rounded-lg hover:bg-[#ede5d5] text-[#6b6359] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-sm text-[#4f4940] leading-relaxed">
          {t('countryWordle.help.introPrefix')}
          <strong>{t('countryWordle.help.introStrong', { max: COUNTRY_MAX_GUESSES })}</strong>
          {t('countryWordle.help.introSuffix')}
        </p>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-2.5 text-xs">
          <div className="rounded-xl bg-[#2d7a4d] text-white p-2.5 sm:p-3">
            <div className="font-bold text-sm mb-0.5">{t('countryWordle.help.greenTitle')}</div>
            {t('countryWordle.help.greenDesc')}
          </div>
          <div className="rounded-xl bg-[#de9e24] text-[#1f180c] p-2.5 sm:p-3">
            <div className="font-bold text-sm mb-0.5">{t('countryWordle.help.yellowTitle')}</div>
            {t('countryWordle.help.yellowDesc')}
          </div>
          <div className="rounded-xl bg-[#c44932] text-white p-2.5 sm:p-3">
            <div className="font-bold text-sm mb-0.5">{t('countryWordle.help.redTitle')}</div>
            {t('countryWordle.help.redDesc')}
          </div>
          <div className="rounded-xl bg-[#7c766e] text-white p-2.5 sm:p-3">
            <div className="font-bold text-sm mb-0.5">{t('countryWordle.help.grayTitle')}</div>
            {t('countryWordle.help.grayDesc')}
          </div>
        </div>

        <ul className="text-xs text-[#4f4940] space-y-2 bg-[#f6f1e7] border border-[#dfd5c2] rounded-xl p-3.5 sm:p-4">
          <li>
            <strong>{t('countryWordle.help.ruleRegionTitle')}</strong>{' '}
            {t('countryWordle.help.ruleRegionDesc')}
          </li>
          <li>
            <strong>{t('countryWordle.help.ruleNumericTitle')}</strong>{' '}
            {t('countryWordle.help.ruleNumericDesc')}
          </li>
          <li>
            <strong>{t('countryWordle.help.ruleArrowsTitle')}</strong>{' '}
            {t('countryWordle.help.ruleArrowsDesc')}
          </li>
        </ul>
      </div>
    </div>
  );
}
