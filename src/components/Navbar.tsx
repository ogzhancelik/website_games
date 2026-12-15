import { Eye, Flag as FlagIcon, HelpCircle, RotateCcw, SlidersHorizontal, Sparkles } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useChainStore } from '../games/game2/store';
import { useWordleStore } from '../games/wordle/store';

interface NavbarProps {
  onOpenHelp: () => void;
}

export function Navbar({ onOpenHelp }: NavbarProps) {
  const location = useLocation();
  const isWordle = location.pathname === '/' || location.pathname === '/wordle';
  const isGame2 = location.pathname === '/oyun2';
  const isReview = location.pathname === '/review';

  const wordle = useWordleStore();
  const chain = useChainStore();

  const activeGame = isWordle
    ? {
        status: wordle.status,
        stats: wordle.stats,
        onNewGame: () => wordle.startNewGame(),
        onGiveUp: wordle.giveUp,
        giveUpLabel: 'Cevabı Gör',
        giveUpTitle: 'Hedef bayrağı göster',
      }
    : isGame2
      ? {
          status: chain.status,
          stats: chain.stats,
          onNewGame: () => chain.startNewGame(),
          onGiveUp: chain.giveUp,
          giveUpLabel: 'Çözümü Gör',
          giveUpTitle: 'Örnek en kısa yolu göster',
        }
      : null;

  return (
    <header className="border-b border-[#dfd5c2] bg-[#fbf7ef]/90 backdrop-blur-sm sticky top-0 z-30">
      <div className="max-w-[1360px] mx-auto px-3 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-2 sm:gap-4">
        <div className="flex items-center gap-3 sm:gap-6 min-w-0">
          <Link to="/" className="flex items-center gap-2 sm:gap-2.5 group min-w-0">
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-[#22201d] text-[#fffdf9] flex items-center justify-center shadow-sm group-hover:bg-[#2d7a4d] transition-colors shrink-0">
              <FlagIcon className="w-4 h-4" />
            </div>
            <div className="flex items-center min-w-0">
              <span className="font-display text-lg sm:text-xl font-bold tracking-tight text-[#22201d] truncate">
                Bayrak Bulmaca
              </span>
              <span className="hidden sm:inline-block ml-2 text-[11px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#ede5d5] text-[#6b6359] shrink-0">
                Test Sürümü
              </span>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-1 bg-[#ede5d5]/70 p-1 rounded-xl border border-[#dfd5c2]">
            <Link
              to="/"
              className={`px-3.5 py-1.5 rounded-lg text-sm font-semibold transition-all ${
                isWordle
                  ? 'bg-[#fffdf9] text-[#22201d] shadow-xs'
                  : 'text-[#6b6359] hover:text-[#22201d]'
              }`}
            >
              1. Oyun: Bayrak Wordle
            </Link>
            <Link
              to="/oyun2"
              className={`px-3.5 py-1.5 rounded-lg text-sm font-semibold transition-all flex items-center gap-1.5 ${
                isGame2
                  ? 'bg-[#fffdf9] text-[#22201d] shadow-xs'
                  : 'text-[#6b6359] hover:text-[#22201d]'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              2. Oyun: Bayrak Zinciri
            </Link>
            {import.meta.env.DEV && (
              <Link
                to="/review"
                className={`px-3.5 py-1.5 rounded-lg text-sm font-semibold transition-all flex items-center gap-1.5 ${
                  isReview
                    ? 'bg-[#fffdf9] text-[#22201d] shadow-xs'
                    : 'text-[#6b6359] hover:text-[#22201d]'
                }`}
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                Veri İncele (195)
              </Link>
            )}
          </nav>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          {activeGame && (
            <>
              <div className="hidden lg:flex items-center gap-3 px-3.5 py-1.5 rounded-xl bg-[#fffdf9] border border-[#dfd5c2] text-xs font-medium text-[#6b6359]">
                <span>
                  Skor: <strong className="text-[#22201d]">{activeGame.stats.won}/{activeGame.stats.played}</strong>
                </span>
                <span className="text-[#dfd5c2]">|</span>
                <span>
                  Seri: <strong className="text-[#2d7a4d]">{activeGame.stats.streak}</strong>
                </span>
              </div>

              <button
                type="button"
                onClick={onOpenHelp}
                aria-label="Kurallar ve Kategoriler"
                className="p-2 sm:px-3 sm:py-2 rounded-xl bg-[#fffdf9] hover:bg-[#ede5d5] border border-[#dfd5c2] text-sm font-semibold text-[#22201d] flex items-center gap-1.5 transition-colors cursor-pointer"
                title="Kurallar"
              >
                <HelpCircle className="w-4 h-4 text-[#6b6359]" />
                <span className="hidden sm:inline">Kurallar</span>
              </button>

              {activeGame.status === 'playing' && (
                <button
                  type="button"
                  onClick={activeGame.onGiveUp}
                  aria-label="Cevabı Gör"
                  className="p-2 sm:px-3 sm:py-2 rounded-xl bg-[#fffdf9] hover:bg-[#fbeae5] border border-[#dfd5c2] hover:border-[#e3b5a8] text-sm font-semibold text-[#9e3521] flex items-center gap-1.5 transition-colors cursor-pointer"
                  title={activeGame.giveUpTitle}
                >
                  <Eye className="w-4 h-4" />
                  <span className="hidden sm:inline">{activeGame.giveUpLabel}</span>
                </button>
              )}

              <button
                type="button"
                onClick={activeGame.onNewGame}
                aria-label="Yeni Oyun"
                className="px-2.5 py-2 sm:px-4 sm:py-2 rounded-xl bg-[#22201d] hover:bg-[#383530] text-[#fffdf9] text-xs sm:text-sm font-semibold flex items-center gap-1.5 sm:gap-2 shadow-xs transition-all cursor-pointer active:scale-[0.98]"
              >
                <RotateCcw className="w-4 h-4" />
                <span className="hidden min-[390px]:inline sm:hidden">Yeni</span>
                <span className="hidden sm:inline">Yeni Oyun</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Mobile & Tablet sub-bar: game switcher + score/streak */}
      <div className="lg:hidden border-t border-[#ece4d4] bg-[#f6f1e7]/80">
        <div className="max-w-[1360px] mx-auto px-3 sm:px-6 py-1.5 flex items-center justify-between gap-2">
          <nav className="flex md:hidden items-center gap-1">
            <Link
              to="/"
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all ${
                isWordle
                  ? 'bg-[#fffdf9] text-[#22201d] shadow-2xs border border-[#dfd5c2]'
                  : 'text-[#6b6359]'
              }`}
            >
              1. Oyun
            </Link>
            <Link
              to="/oyun2"
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all flex items-center gap-1 ${
                isGame2
                  ? 'bg-[#fffdf9] text-[#22201d] shadow-2xs border border-[#dfd5c2]'
                  : 'text-[#6b6359]'
              }`}
            >
              <Sparkles className="w-3 h-3" />
              2. Oyun
            </Link>
          </nav>

          {activeGame && (
            <div className="flex items-center gap-2.5 text-xs font-medium text-[#6b6359] ml-auto">
              <span>
                Skor: <strong className="text-[#22201d]">{activeGame.stats.won}/{activeGame.stats.played}</strong>
              </span>
              <span className="text-[#cfc3ac]">•</span>
              <span>
                Seri: <strong className="text-[#2d7a4d]">{activeGame.stats.streak}</strong>
              </span>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
