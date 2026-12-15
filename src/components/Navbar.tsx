import { Eye, Flag as FlagIcon, HelpCircle, RotateCcw, SlidersHorizontal, Sparkles } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useWordleStore } from '../games/wordle/store';

interface NavbarProps {
  onOpenHelp: () => void;
}

export function Navbar({ onOpenHelp }: NavbarProps) {
  const location = useLocation();
  const isWordle = location.pathname === '/' || location.pathname === '/wordle';
  const isGame2 = location.pathname === '/oyun2';
  const isReview = location.pathname === '/review';

  const { status, stats, startNewGame, giveUp } = useWordleStore();

  return (
    <header className="border-b border-[#dfd5c2] bg-[#fbf7ef]/90 backdrop-blur-sm sticky top-0 z-30">
      <div className="max-w-[1360px] mx-auto px-6 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-6">
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="w-9 h-9 rounded-xl bg-[#22201d] text-[#fffdf9] flex items-center justify-center shadow-sm group-hover:bg-[#2d7a4d] transition-colors">
              <FlagIcon className="w-4 h-4" />
            </div>
            <div>
              <span className="font-display text-xl font-bold tracking-tight text-[#22201d]">
                Bayrak Bulmaca
              </span>
              <span className="ml-2 text-[11px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#ede5d5] text-[#6b6359]">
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
              2. Oyun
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

        <div className="flex items-center gap-2.5">
          {isWordle && (
            <>
              <div className="hidden lg:flex items-center gap-3 px-3.5 py-1.5 rounded-xl bg-[#fffdf9] border border-[#dfd5c2] text-xs font-medium text-[#6b6359]">
                <span>
                  Skor: <strong className="text-[#22201d]">{stats.won}/{stats.played}</strong>
                </span>
                <span className="text-[#dfd5c2]">|</span>
                <span>
                  Seri: <strong className="text-[#2d7a4d]">{stats.streak}</strong>
                </span>
              </div>

              <button
                type="button"
                onClick={onOpenHelp}
                className="px-3 py-2 rounded-xl bg-[#fffdf9] hover:bg-[#ede5d5] border border-[#dfd5c2] text-sm font-semibold text-[#22201d] flex items-center gap-1.5 transition-colors cursor-pointer"
                title="Kurallar ve Kategoriler"
              >
                <HelpCircle className="w-4 h-4 text-[#6b6359]" />
                <span className="hidden sm:inline">Kurallar</span>
              </button>

              {status === 'playing' && (
                <button
                  type="button"
                  onClick={giveUp}
                  className="px-3 py-2 rounded-xl bg-[#fffdf9] hover:bg-[#fbeae5] border border-[#dfd5c2] hover:border-[#e3b5a8] text-sm font-semibold text-[#9e3521] flex items-center gap-1.5 transition-colors cursor-pointer"
                  title="Hedef bayrağı göster"
                >
                  <Eye className="w-4 h-4" />
                  <span className="hidden sm:inline">Cevabı Gör</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => startNewGame()}
                className="px-4 py-2 rounded-xl bg-[#22201d] hover:bg-[#383530] text-[#fffdf9] text-sm font-semibold flex items-center gap-2 shadow-xs transition-all cursor-pointer active:scale-[0.98]"
              >
                <RotateCcw className="w-4 h-4" />
                Yeni Oyun
              </button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
