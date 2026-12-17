import { ArrowRight } from 'lucide-react';
import { useI18n } from '../../i18n';
import { ChainBoard } from './ChainBoard';
import { ChainInput } from './ChainInput';
import { ChainResultBanner } from './ChainResultBanner';
import { useChainStore } from './store';

export function ChainPage() {
  const { t, getCountryName } = useI18n();
  const { start, target, steps, optimalPath } = useChainStore();
  const movesCount = steps.filter((s) => !s.autoCompleted).length;
  const optimalMoves = Math.max(1, optimalPath.length - 2);
  const startName = getCountryName(start.code);
  const targetName = getCountryName(target.code);

  return (
    <main className="max-w-[1360px] mx-auto px-3 sm:px-6 py-6 space-y-5">
      {/* Compact Start -> Target overview header */}
      <section className="max-w-2xl mx-auto w-full bg-[#fffdf9] border border-[#dfd5c2] rounded-2xl p-4 shadow-2xs">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src={start.image}
              alt={startName}
              className="w-12 h-9 object-cover rounded-md border border-[#dfd5c2] shrink-0 bg-[#f6f1e7]"
            />
            <div className="min-w-0">
              <div className="text-[10px] font-bold uppercase tracking-wider text-[#8a8073]">
                {t('chain.start')}
              </div>
              <div className="font-display font-bold text-base text-[#22201d] truncate">
                {startName}
              </div>
            </div>
          </div>

          <div className="flex flex-col items-center shrink-0 px-2">
            <div className="flex items-center gap-1 text-xs font-bold text-[#2d7a4d]">
              <span>{t('chain.moves', { count: movesCount })}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </div>
            <span className="text-[11px] text-[#8a8073]">
              {t('chain.shortest', { count: optimalMoves })}
            </span>
          </div>

          <div className="flex items-center gap-3 min-w-0 justify-end text-right">
            <div className="min-w-0">
              <div className="text-[10px] font-bold uppercase tracking-wider text-[#2d7a4d]">
                {t('chain.target')}
              </div>
              <div className="font-display font-bold text-base text-[#22201d] truncate">
                {targetName}
              </div>
            </div>
            <img
              src={target.image}
              alt={targetName}
              className="w-12 h-9 object-cover rounded-md border border-[#dfd5c2] shrink-0 bg-[#f6f1e7]"
            />
          </div>
        </div>
      </section>

      <div className="flex flex-col gap-5">
        <ChainResultBanner className="order-3 lg:order-1" />
        <div className="order-1 lg:order-2 sticky top-[72px] z-20 py-1.5 bg-[#f6f1e7]/90 backdrop-blur-xs -mx-2 px-2">
          <ChainInput />
        </div>
        <div className="order-2 lg:order-3">
          <ChainBoard />
        </div>
      </div>
    </main>
  );
}
