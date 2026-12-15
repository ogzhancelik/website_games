import { ArrowDown, CheckCircle2, Flag as FlagIcon, Link2 } from 'lucide-react';
import { FeatureBadges } from './FeatureBadges';
import { useChainStore } from './store';

export function ChainBoard() {
  const { start, target, steps, status } = useChainStore();

  return (
    <section className="max-w-2xl mx-auto w-full space-y-2">
      {/* Start Node */}
      <div className="bg-[#fffdf9] border border-[#dfd5c2] rounded-2xl p-4 shadow-2xs flex items-center gap-4">
        <img
          src={start.image}
          alt={start.names.tr}
          className="w-16 h-11 object-cover rounded-lg border border-[#dfd5c2] shadow-2xs shrink-0 bg-[#f6f1e7]"
        />
        <div className="min-w-0 flex-1 space-y-1.5">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-[#22201d] text-[#fffdf9]">
              Başlangıç
            </span>
            <h3 className="font-display text-lg font-bold text-[#22201d] truncate">
              {start.names.tr}
            </h3>
            {steps.length === 0 && status === 'playing' && (
              <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[#e6f3eb] text-[#215e3a] border border-[#b9dec6]">
                Şu an buradasın
              </span>
            )}
          </div>
          <FeatureBadges
            colors={start.colors}
            layouts={start.layouts}
            symbols={start.symbols}
            compact
            showEmptySymbolHint
          />
        </div>
      </div>

      {/* Player Steps */}
      {steps.map((step, index) => {
        const isLast = index === steps.length - 1;
        const isTarget = step.flag.code === target.code;

        return (
          <div key={step.flag.code} className="space-y-2 animate-tile">
            {/* Link connector showing shared features */}
            <div className="flex items-center justify-center gap-2 py-0.5">
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#ede5d5]/90 border border-[#d6c9b0] text-xs">
                <Link2 className="w-3.5 h-3.5 text-[#2d7a4d] shrink-0" />
                <span className="font-semibold text-[#595248] shrink-0">Ortak:</span>
                <FeatureBadges
                  colors={step.sharedWithPrevious.colors}
                  layouts={step.sharedWithPrevious.layouts}
                  symbols={step.sharedWithPrevious.symbols}
                  compact
                />
              </div>
            </div>

            {/* Step Flag Card */}
            <div
              className={`rounded-2xl p-4 shadow-2xs flex items-center gap-4 border ${
                isTarget
                  ? 'bg-[#eef7f1] border-[#2d7a4d]'
                  : isLast && status === 'playing'
                    ? 'bg-[#fffdf9] border-[#22201d] ring-1 ring-[#22201d]/10'
                    : 'bg-[#fffdf9] border-[#dfd5c2]'
              }`}
            >
              <img
                src={step.flag.image}
                alt={step.flag.names.tr}
                className="w-16 h-11 object-cover rounded-lg border border-[#dfd5c2] shadow-2xs shrink-0 bg-[#f6f1e7]"
              />
              <div className="min-w-0 flex-1 space-y-1.5">
                <div className="flex items-center gap-2 flex-wrap">
                  <span
                    className={`text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md ${
                      isTarget
                        ? 'bg-[#2d7a4d] text-white'
                        : 'bg-[#ede5d5] text-[#595248]'
                    }`}
                  >
                    {isTarget
                      ? step.autoCompleted
                        ? 'Hedefe Otomatik Bağlandı'
                        : 'Hedefe Ulaşıldı'
                      : `${index + 1}. Hamle`}
                  </span>
                  <h3 className="font-display text-lg font-bold text-[#22201d] truncate">
                    {step.flag.names.tr}
                  </h3>
                  {isTarget && <CheckCircle2 className="w-4 h-4 text-[#2d7a4d]" />}
                  {isLast && !isTarget && status === 'playing' && (
                    <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[#e6f3eb] text-[#215e3a] border border-[#b9dec6]">
                      Şu an buradasın
                    </span>
                  )}
                </div>
                <FeatureBadges
                  colors={step.flag.colors}
                  layouts={step.flag.layouts}
                  symbols={step.flag.symbols}
                  compact
                  showEmptySymbolHint
                />
              </div>
            </div>
          </div>
        );
      })}

      {/* Target preview node while still playing */}
      {status === 'playing' && (
        <div className="space-y-2 pt-1">
          <div className="flex justify-center">
            <div className="flex flex-col items-center text-[#9a9083]">
              <div className="w-px h-4 border-l-2 border-dashed border-[#cfc3ac]" />
              <ArrowDown className="w-4 h-4 -mt-1" />
            </div>
          </div>

          <div className="bg-[#fbf7ef] border-2 border-dashed border-[#cfc3ac] rounded-2xl p-4 flex items-center gap-4">
            <img
              src={target.image}
              alt={target.names.tr}
              className="w-16 h-11 object-cover rounded-lg border border-[#dfd5c2] shadow-2xs shrink-0 bg-[#f6f1e7]"
            />
            <div className="min-w-0 flex-1 space-y-1.5">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-[#2d7a4d] text-white inline-flex items-center gap-1">
                  <FlagIcon className="w-3 h-3" />
                  Hedef
                </span>
                <h3 className="font-display text-lg font-bold text-[#22201d] truncate">
                  {target.names.tr}
                </h3>
              </div>
              <FeatureBadges
                colors={target.colors}
                layouts={target.layouts}
                symbols={target.symbols}
                compact
                showEmptySymbolHint
              />
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
