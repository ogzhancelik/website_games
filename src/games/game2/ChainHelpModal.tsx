import { X } from 'lucide-react';
import { useI18n } from '../../i18n';

interface ChainHelpModalProps {
  open: boolean;
  onClose: () => void;
}

export function ChainHelpModal({ open, onClose }: ChainHelpModalProps) {
  const { t } = useI18n();

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[2px] flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-[#fffdf9] border border-[#cfc3ac] rounded-2xl max-w-xl w-full p-6 shadow-2xl space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#ece4d4] pb-3">
          <h2 className="font-display text-xl font-bold text-[#22201d]">
            {t('chain.help.title')}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t('chain.help.closeAria')}
            className="p-1.5 rounded-lg hover:bg-[#ede5d5] text-[#6b6359] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-sm text-[#4f4940] leading-relaxed">
          {t('chain.help.introPrefix')}
          <strong>{t('chain.help.introStart')}</strong>
          {t('chain.help.introMid')}
          <strong>{t('chain.help.introTarget')}</strong>
          {t('chain.help.introSuffix')}
        </p>

        <ul className="text-xs text-[#4f4940] space-y-2.5 bg-[#f6f1e7] border border-[#dfd5c2] rounded-xl p-4">
          <li>
            <strong>{t('chain.help.ruleMinTwoTitle')}</strong>
            {t('chain.help.ruleMinTwoPart1')}
            <strong>{t('chain.help.ruleMinTwoColor')}</strong>
            {t('chain.help.ruleMinTwoPart2')}
            <strong>{t('chain.help.ruleMinTwoLayout')}</strong>
            {t('chain.help.ruleMinTwoPart3')}
            <strong>{t('chain.help.ruleMinTwoSymbol')}</strong>
            {t('chain.help.ruleMinTwoPart4')}
            <strong>{t('chain.help.ruleMinTwoAtLeast')}</strong>
            {t('chain.help.ruleMinTwoPart5')}
          </li>
          <li>
            <strong>{t('chain.help.ruleSingleTitle')}</strong>
            {t('chain.help.ruleSinglePart1')}
            <strong>{t('chain.help.ruleSingleNoSymbol')}</strong>
            {t('chain.help.ruleSinglePart2')}
          </li>
          <li>
            <strong>{t('chain.help.ruleExampleTitle')}</strong>
            {t('chain.help.ruleExamplePart1')}
            <em>{t('chain.help.ruleExample1')}</em>
            {t('chain.help.ruleExamplePart2')}
            <em>{t('chain.help.ruleExample2')}</em>
            {t('chain.help.ruleExamplePart3')}
            <em>{t('chain.help.ruleExample3')}</em>
            {t('chain.help.ruleExamplePart4')}
          </li>
          <li>
            <strong>{t('chain.help.ruleAutoTitle')}</strong>
            {t('chain.help.ruleAutoBody')}
          </li>
          <li>
            <strong>{t('chain.help.rulePairTitle')}</strong>
            {t('chain.help.rulePairPart1')}
            <strong>{t('chain.help.rulePairStrong')}</strong>
            {t('chain.help.rulePairPart2')}
          </li>
          <li>
            <strong>{t('chain.help.ruleUndoTitle')}</strong>
            {t('chain.help.ruleUndoBody')}
          </li>
        </ul>
      </div>
    </div>
  );
}
