import {
  Bug,
  Calendar,
  Check,
  Eye,
  Flag as FlagIcon,
  Globe,
  HelpCircle,
  Infinity as InfinityIcon,
  Menu,
  RotateCcw,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ALL_FLAGS } from '../core/flags';
import { useGameModeStore } from '../core/gameMode';
import { useCountryWordleStore } from '../games/country-wordle/store';
import { useChainStore } from '../games/game2/store';
import { useWordleStore } from '../games/wordle/store';
import { LOCALES, SUPPORTED_LOCALES, useI18n, type Locale } from '../i18n';

interface NavbarProps {
  onOpenHelp: () => void;
  onOpenBugReport: () => void;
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
                  className={`w-full px-3 py-2 text-left text-xs sm:text-sm flex items-center justify-between gap-2 transition-colors cursor-pointer ${selected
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

export function Navbar({ onOpenHelp, onOpenBugReport }: NavbarProps) {
  const { locale, setLocale, t } = useI18n();
  const location = useLocation();
  const isWordle = location.pathname === '/' || location.pathname === '/wordle';
  const isGame2 = location.pathname === '/flag-chain' || location.pathname === '/oyun2';
  const isGame3 =
    location.pathname === '/country-guesser' ||
    location.pathname === '/country-flagsle' ||
    location.pathname === '/country-wordle' ||
    location.pathname === '/oyun3';
  const isReview = location.pathname === '/review';
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  useEffect(() => {
    setMobileDrawerOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!mobileDrawerOpen) return;
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') setMobileDrawerOpen(false);
    }
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [mobileDrawerOpen]);

  const wordle = useWordleStore();
  const chain = useChainStore();
  const countryWordle = useCountryWordleStore();
  const { mode, endlessUnlocked, setMode } = useGameModeStore();

  const activeGame: {
    status: string;
    onNewGame: () => void;
    onGiveUp?: () => void;
    giveUpLabel?: string;
    giveUpTitle?: string;
  } | null = isWordle
      ? {
        status: wordle.status,
        onNewGame: () => wordle.startNewGame(),
      }
      : isGame2
        ? {
          status: chain.status,
          onNewGame: () => chain.startNewGame(),
        }
        : isGame3
          ? {
            status: countryWordle.status,
            onNewGame: () => countryWordle.startNewGame(),
            onGiveUp: countryWordle.giveUp,
            giveUpLabel: t('nav.showAnswer'),
            giveUpTitle: t('nav.showCountryAnswerTitle'),
          }
          : null;

  return (
    <>
      <header className="border-b border-[#dfd5c2] bg-[#fbf7ef]/90 backdrop-blur-sm sticky top-0 z-30">
        <div className="max-w-[1360px] mx-auto px-3 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-2 sm:gap-4">
          <div className="flex items-center gap-2 sm:gap-6 min-w-0">
            <button
              type="button"
              onClick={() => setMobileDrawerOpen((prev) => !prev)}
              aria-label={mobileDrawerOpen ? t('nav.menuClose') : t('nav.menuOpen')}
              aria-expanded={mobileDrawerOpen}
              aria-controls="mobile-game-drawer"
              className="md:hidden p-2 rounded-xl bg-[#fffdf9] hover:bg-[#ede5d5] border border-[#dfd5c2] text-[#22201d] flex items-center justify-center transition-colors cursor-pointer shrink-0"
            >
              {mobileDrawerOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>

            <Link to="/" className="flex items-center gap-2 sm:gap-2.5 group min-w-0">
              <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-[#22201d] text-[#fffdf9] flex items-center justify-center shadow-sm group-hover:bg-[#2d7a4d] transition-colors shrink-0">
                <FlagIcon className="w-4 h-4" />
              </div>
              <div className="flex items-center min-w-0">
                <span className="font-display text-lg sm:text-xl font-bold tracking-tight text-[#22201d] truncate">
                  {t('app.brand')}
                </span>
              </div>
            </Link>

            <nav className="hidden md:flex items-center gap-1 bg-[#ede5d5]/70 p-1 rounded-xl border border-[#dfd5c2]">
              <Link
                to="/"
                className={`px-3.5 py-1.5 rounded-lg text-sm font-semibold transition-all ${isWordle
                  ? 'bg-[#fffdf9] text-[#22201d] shadow-xs'
                  : 'text-[#6b6359] hover:text-[#22201d]'
                  }`}
              >
                {t('nav.game1')}
              </Link>
              <Link
                to="/flag-chain"
                className={`px-3.5 py-1.5 rounded-lg text-sm font-semibold transition-all ${isGame2
                  ? 'bg-[#fffdf9] text-[#22201d] shadow-xs'
                  : 'text-[#6b6359] hover:text-[#22201d]'
              }`}
            >
              {t('nav.game2')}
            </Link>
            <Link
              to="/country-guesser"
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
                  className={`px-3.5 py-1.5 rounded-lg text-sm font-semibold transition-all flex items-center gap-1.5 ${isReview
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
                <button
                  type="button"
                  onClick={onOpenHelp}
                  aria-label={t('nav.rulesAria')}
                  className="p-2 rounded-xl bg-[#fffdf9] hover:bg-[#ede5d5] border border-[#dfd5c2] text-[#6b6359] hover:text-[#22201d] flex items-center justify-center transition-colors cursor-pointer"
                  title={t('nav.rules')}
                >
                  <HelpCircle className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={onOpenBugReport}
                  aria-label={t('nav.reportBug')}
                  className="hidden md:flex p-2 rounded-xl bg-[#fffdf9] hover:bg-[#ede5d5] border border-[#dfd5c2] text-[#6b6359] hover:text-[#22201d] items-center justify-center transition-colors cursor-pointer"
                  title={t('nav.reportBug')}
                >
                  <Bug className="w-4 h-4" />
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

                {endlessUnlocked && (
                  <div
                    role="group"
                    aria-label={t('mode.label')}
                    className="flex items-center bg-[#ede5d5]/80 p-0.5 rounded-xl border border-[#dfd5c2]"
                  >
                    <button
                      type="button"
                      onClick={() => setMode('daily')}
                      aria-label={t('mode.daily')}
                      className={`px-2 py-1.5 rounded-lg flex items-center justify-center transition-all cursor-pointer ${mode === 'daily'
                        ? 'bg-[#fffdf9] text-[#22201d] shadow-xs'
                        : 'text-[#6b6359] hover:text-[#22201d]'
                        }`}
                      title={t('mode.daily')}
                    >
                      <Calendar className="w-3.5 h-3.5 shrink-0" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setMode('endless')}
                      aria-label={t('mode.endless')}
                      className={`px-2 py-1.5 rounded-lg flex items-center justify-center transition-all cursor-pointer ${mode === 'endless'
                        ? 'bg-[#22201d] text-[#fffdf9] shadow-xs'
                        : 'text-[#6b6359] hover:text-[#22201d]'
                        }`}
                      title={t('mode.endless')}
                    >
                      <InfinityIcon className="w-3.5 h-3.5 shrink-0" />
                    </button>
                  </div>
                )}

                {mode === 'endless' && (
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
                )}
              </>
            )}

            <div className="hidden md:block">
              <LanguageSwitcher />
            </div>
          </div>
        </div>

        {/* Mobile Game Drawer */}
        {mobileDrawerOpen && (
          <div
            id="mobile-game-drawer"
            className="md:hidden absolute left-0 right-0 top-full border-b border-[#dfd5c2] bg-[#fbf7ef] shadow-lg px-3 py-3 space-y-3"
          >
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#8a8073] px-2 pb-1.5">
                {t('nav.games')}
              </div>
              <nav className="flex flex-col gap-1 bg-[#ede5d5]/70 p-1.5 rounded-xl border border-[#dfd5c2]">
                <Link
                  to="/"
                  onClick={() => setMobileDrawerOpen(false)}
                  className={`px-3 py-2.5 rounded-lg text-sm font-semibold transition-all flex items-center justify-between ${isWordle
                    ? 'bg-[#fffdf9] text-[#22201d] shadow-xs'
                    : 'text-[#6b6359] hover:text-[#22201d]'
                    }`}
                >
                  <span>{t('nav.game1')}</span>
                  {isWordle && <Check className="w-4 h-4 text-[#2d7a4d] shrink-0" />}
                </Link>
                <Link
                  to="/flag-chain"
                  onClick={() => setMobileDrawerOpen(false)}
                  className={`px-3 py-2.5 rounded-lg text-sm font-semibold transition-all flex items-center justify-between ${isGame2
                    ? 'bg-[#fffdf9] text-[#22201d] shadow-xs'
                    : 'text-[#6b6359] hover:text-[#22201d]'
                    }`}
                >
                  <span>{t('nav.game2')}</span>
                  {isGame2 && <Check className="w-4 h-4 text-[#2d7a4d] shrink-0" />}
                </Link>
                <Link
                  to="/country-guesser"
                  onClick={() => setMobileDrawerOpen(false)}
                  className={`px-3 py-2.5 rounded-lg text-sm font-semibold transition-all flex items-center justify-between ${isGame3
                    ? 'bg-[#fffdf9] text-[#22201d] shadow-xs'
                    : 'text-[#6b6359] hover:text-[#22201d]'
                    }`}
                >
                  <span>{t('nav.game3')}</span>
                  {isGame3 && <Check className="w-4 h-4 text-[#2d7a4d] shrink-0" />}
                </Link>
                {import.meta.env.DEV && (
                  <Link
                    to="/review"
                    onClick={() => setMobileDrawerOpen(false)}
                    className={`px-3 py-2.5 rounded-lg text-sm font-semibold transition-all flex items-center justify-between ${isReview
                      ? 'bg-[#fffdf9] text-[#22201d] shadow-xs'
                      : 'text-[#6b6359] hover:text-[#22201d]'
                      }`}
                  >
                    <span className="flex items-center gap-1.5">
                      <SlidersHorizontal className="w-3.5 h-3.5" />
                      {t('nav.review', { count: ALL_FLAGS.length })}
                    </span>
                    {isReview && <Check className="w-4 h-4 text-[#2d7a4d] shrink-0" />}
                  </Link>
                )}
              </nav>
            </div>

            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#8a8073] px-2 pb-1.5 flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5" />
                <span>{t('languages.label')}</span>
              </div>
              <div
                role="radiogroup"
                aria-label={t('languages.label')}
                className="grid grid-cols-3 gap-1 bg-[#ede5d5]/70 p-1.5 rounded-xl border border-[#dfd5c2]"
              >
                {SUPPORTED_LOCALES.map((code) => {
                  const selected = code === locale;
                  return (
                    <button
                      key={code}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => setLocale(code)}
                      className={`px-2.5 py-2 rounded-lg text-xs font-semibold transition-all flex items-center justify-center gap-1 cursor-pointer ${selected
                        ? 'bg-[#fffdf9] text-[#22201d] shadow-xs'
                        : 'text-[#6b6359] hover:text-[#22201d]'
                        }`}
                    >
                      <span>{LOCALES[code].meta.name}</span>
                      {selected && <Check className="w-3.5 h-3.5 text-[#2d7a4d] shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </div>

            {activeGame && (
              <button
                type="button"
                onClick={() => {
                  setMobileDrawerOpen(false);
                  onOpenBugReport();
                }}
                className="w-full px-3 py-2.5 rounded-xl bg-[#fffdf9] hover:bg-[#ede5d5] border border-[#dfd5c2] text-sm font-semibold text-[#22201d] flex items-center gap-2 transition-colors cursor-pointer"
              >
                <Bug className="w-4 h-4 text-[#6b6359] shrink-0" />
                <span>{t('nav.reportBug')}</span>
              </button>
            )}
          </div>
        )}
      </header>

      {mobileDrawerOpen && (
        <div
          className="md:hidden fixed inset-0 bg-[#22201d]/25 backdrop-blur-[1px] z-20"
          onClick={() => setMobileDrawerOpen(false)}
          aria-hidden="true"
        />
      )}
    </>
  );
}
