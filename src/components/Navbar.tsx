import {
  Check,
  Eye,
  Flag as FlagIcon,
  Globe,
  HelpCircle,
  RotateCcw,
  SlidersHorizontal,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ALL_FLAGS } from '../core/flags';
import { useCountryWordleStore } from '../games/country-wordle/store';
import { useChainStore } from '../games/game2/store';
import { useWordleStore } from '../games/wordle/store';
import { LOCALES, SUPPORTED_LOCALES, useI18n, type Locale } from '../i18n';

interface NavbarProps {
  onOpenHelp: () => void;
}

function LanguageSwitcher() {
  const { locale, setLocale, t } = useI18n();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutside(e: PointerEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener('pointerdown', handleOutside);
    return () => document.removeEventListener('pointerdown', handleOutside);
  }, []);

  const choose = (next: Locale) => {
    setLocale(next);
    setOpen(false);
  };

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={t('languages.label')}
        aria-expanded={open}
        aria-haspopup="listbox"
        title={t('languages.label')}
        className="px-2 sm:px-2.5 py-2 rounded-xl bg-[#fffdf9] hover:bg-[#ede5d5] border border-[#dfd5c2] text-xs sm:text-sm font-semibold text-[#22201d] flex items-center gap-1.5 transition-colors cursor-pointer"
      >
        <Globe className="w-4 h-4 text-[#6b6359] shrink-0" />
        <span className="font-bold tracking-wide">{LOCALES[locale].meta.shortName}</span>
      </button>

      {open && (
        <ul
          role="listbox"
          aria-label={t('languages.label')}
          className="absolute right-0 mt-1.5 w-36 bg-[#fffdf9] border border-[#cfc3ac] rounded-xl shadow-lg overflow-hidden z-50 py-1"
        >
          {SUPPORTED_LOCALES.map((code) => {
            const selected = code === locale;
            return (
              <li key={code} role="option" aria-selected={selected}>
                <button
                  type="button"
                  onClick={() => choose(code)}
                  className={`w-full px-3 py-2 text-left text-xs sm:text-sm flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                    selected
                      ? 'bg-[#ede5d5] font-bold text-[#22201d]'
                      : 'text-[#4f4940] hover:bg-[#f6f1e7] font-medium'
                  }`}
                >
                  <span>{LOCALES[code].meta.name}</span>
                  {selected && <Check className="w-3.5 h-3.5 text-[#2d7a4d] shrink-0" />}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

export function Navbar({ onOpenHelp }: NavbarProps) {
  const { t } = useI18n();
  const location = useLocation();
  const isWordle = location.pathname === '/' || location.pathname === '/wordle';
  const isGame2 = location.pathname === '/oyun2';
  const isGame3 = location.pathname === '/oyun3';
  const isReview = location.pathname === '/review';

  const wordle = useWordleStore();
  const chain = useChainStore();
  const countryWordle = useCountryWordleStore();

  const activeGame: {
    status: string;
    stats: { played: number; won: number; streak: number };
    onNewGame: () => void;
    onGiveUp?: () => void;
    giveUpLabel?: string;
    giveUpTitle?: string;
  } | null = isWordle
    ? {
        status: wordle.status,
        stats: wordle.stats,
        onNewGame: () => wordle.startNewGame(),
      }
    : isGame2
      ? {
          status: chain.status,
          stats: chain.stats,
          onNewGame: () => chain.startNewGame(),
          onGiveUp: chain.giveUp,
          giveUpLabel: t('nav.showSolution'),
          giveUpTitle: t('nav.showSolutionTitle'),
        }
      : isGame3
        ? {
            status: countryWordle.status,
            stats: countryWordle.stats,
            onNewGame: () => countryWordle.startNewGame(),
            onGiveUp: countryWordle.giveUp,
            giveUpLabel: t('nav.showAnswer'),
            giveUpTitle: t('nav.showCountryAnswerTitle'),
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
                {t('app.brand')}
              </span>
              <span className="hidden sm:inline-block ml-2 text-[11px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#ede5d5] text-[#6b6359] shrink-0">
                {t('app.betaBadge')}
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
              {t('nav.game1')}
            </Link>
            <Link
              to="/oyun2"
              className={`px-3.5 py-1.5 rounded-lg text-sm font-semibold transition-all ${
                isGame2
                  ? 'bg-[#fffdf9] text-[#22201d] shadow-xs'
                  : 'text-[#6b6359] hover:text-[#22201d]'
              }`}
            >
              {t('nav.game2')}
            </Link>
            <Link
              to="/oyun3"
              className={`px-3.5 py-1.5 rounded-lg text-sm font-semibold transition-all ${
                isGame3
                  ? 'bg-[#fffdf9] text-[#22201d] shadow-xs'
                  : 'text-[#6b6359] hover:text-[#22201d]'
              }`}
            >
              {t('nav.game3')}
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
                {t('nav.review', { count: ALL_FLAGS.length })}
              </Link>
            )}
          </nav>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          {activeGame && (
            <>
              <div className="hidden lg:flex items-center gap-3 px-3.5 py-1.5 rounded-xl bg-[#fffdf9] border border-[#dfd5c2] text-xs font-medium text-[#6b6359]">
                <span>
                  {t('nav.score')}{' '}
                  <strong className="text-[#22201d]">
                    {activeGame.stats.won}/{activeGame.stats.played}
                  </strong>
                </span>
                <span className="text-[#dfd5c2]">|</span>
                <span>
                  {t('nav.streak')}{' '}
                  <strong className="text-[#2d7a4d]">{activeGame.stats.streak}</strong>
                </span>
              </div>

              <button
                type="button"
                onClick={onOpenHelp}
                aria-label={t('nav.rulesAria')}
                className="p-2 sm:px-3 sm:py-2 rounded-xl bg-[#fffdf9] hover:bg-[#ede5d5] border border-[#dfd5c2] text-sm font-semibold text-[#22201d] flex items-center gap-1.5 transition-colors cursor-pointer"
                title={t('nav.rules')}
              >
                <HelpCircle className="w-4 h-4 text-[#6b6359]" />
                <span className="hidden sm:inline">{t('nav.rules')}</span>
              </button>

              {activeGame.status === 'playing' && activeGame.onGiveUp && (
                <button
                  type="button"
                  onClick={activeGame.onGiveUp}
                  aria-label={activeGame.giveUpLabel}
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
                aria-label={t('nav.newGame')}
                className="px-2.5 py-2 sm:px-4 sm:py-2 rounded-xl bg-[#22201d] hover:bg-[#383530] text-[#fffdf9] text-xs sm:text-sm font-semibold flex items-center gap-1.5 sm:gap-2 shadow-xs transition-all cursor-pointer active:scale-[0.98]"
              >
                <RotateCcw className="w-4 h-4" />
                <span className="hidden min-[390px]:inline sm:hidden">{t('nav.newShort')}</span>
                <span className="hidden sm:inline">{t('nav.newGame')}</span>
              </button>
            </>
          )}

          <LanguageSwitcher />
        </div>
      </div>

      {/* Mobile Game Switcher */}
      <div className="md:hidden border-t border-[#e8dfd0] px-3 py-1.5 bg-[#f6f1e7]/80">
        <nav className="grid grid-cols-3 gap-1 bg-[#ede5d5]/80 p-1 rounded-xl border border-[#dfd5c2]">
          <Link
            to="/"
            className={`py-1.5 rounded-lg text-xs font-bold text-center transition-all ${
              isWordle
                ? 'bg-[#fffdf9] text-[#22201d] shadow-xs'
                : 'text-[#6b6359] hover:text-[#22201d]'
            }`}
          >
            1. {t('nav.game1Short')}
          </Link>
          <Link
            to="/oyun2"
            className={`py-1.5 rounded-lg text-xs font-bold text-center transition-all ${
              isGame2
                ? 'bg-[#fffdf9] text-[#22201d] shadow-xs'
                : 'text-[#6b6359] hover:text-[#22201d]'
            }`}
          >
            2. {t('nav.game2Short')}
          </Link>
          <Link
            to="/oyun3"
            className={`py-1.5 rounded-lg text-xs font-bold text-center transition-all ${
              isGame3
                ? 'bg-[#fffdf9] text-[#22201d] shadow-xs'
                : 'text-[#6b6359] hover:text-[#22201d]'
            }`}
          >
            3. {t('nav.game3Short')}
          </Link>
        </nav>
      </div>
    </header>
  );
}
