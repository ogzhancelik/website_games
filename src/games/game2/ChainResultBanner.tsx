import { ArrowRight, RotateCcw, Trophy } from 'lucide-react';
import { getSharedFeatures } from '../../core/flagChain';
import { FeatureBadges } from './FeatureBadges';
import { useChainStore } from './store';

export function ChainResultBanner() {
  const { start, target, steps, optimalPath, status, startNewGame } = useChainStore();

  if (status === 'playing') return null;

  const movesCount = steps.filter((s) => !s.autoCompleted).length;
  const optimalMoves = Math.max(1, optimalPath.length - 2);
  const isWon = status === 'won';
  const isOptimal = isWon && movesCount <= optimalMoves;

  return (
    <section
      className={`max-w-2xl mx-auto w-full rounded-2xl border p-5 shadow-sm animate-tile space-y-4 ${
        isWon
          ? 'bg-[#eef7f1] border-[#b7dec5]'
          : 'bg-[#fbf4eb] border-[#e2c9a6]'
      }`}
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
                  ? `Mükemmel! ${movesCount} hamlede hedefe ulaştın!`
                  : `Tebrikler! ${movesCount} hamlede hedefe ulaştın!`
                : 'Örnek En Kısa Yol'}
            </h2>
            <p className="text-sm text-[#595248] mt-0.5">
              <strong>{start.names.tr}</strong> → <strong>{target.names.tr}</strong> için en kısa
              çözüm <strong>{optimalMoves} ara bayrak</strong>.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => startNewGame()}
          className="px-4 py-2.5 rounded-xl bg-[#22201d] hover:bg-[#383530] text-[#fffdf9] text-sm font-semibold flex items-center justify-center gap-2 shrink-0 cursor-pointer transition-colors"
        >
          <RotateCcw className="w-4 h-4" />
          Yeni Oyun
        </button>
      </div>

      {/* Show an example optimal path when the user gave up or took more than optimal steps */}
      {(!isWon || !isOptimal) && optimalPath.length >= 2 && (
        <div className="bg-[#fffdf9] border border-[#dfd5c2] rounded-xl p-3.5 space-y-2.5">
          <div className="text-xs font-bold uppercase tracking-wider text-[#6b6359]">
            Örnek En Kısa Zincir ({optimalMoves} ara bayrak)
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {optimalPath.map((flag, i) => {
              const prev = i > 0 ? optimalPath[i - 1] : null;
              const shared = prev ? getSharedFeatures(prev, flag) : null;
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
                      alt={flag.names.tr}
                      className="w-7 aspect-[4/3] object-cover rounded-xs border border-[#dfd5c2]"
                    />
                    <span className="text-xs font-bold text-[#22201d]">{flag.names.tr}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
