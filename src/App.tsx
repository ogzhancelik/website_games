import { Infinity as InfinityIcon, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { BugReportModal } from './components/BugReportModal';
import { Navbar } from './components/Navbar';
import { useGameModeStore } from './core/gameMode';
import { CountryHelpModal } from './games/country-wordle/CountryHelpModal';
import { CountryWordlePage } from './games/country-wordle/CountryWordlePage';
import { useCountryWordleStore } from './games/country-wordle/store';
import { ChainHelpModal } from './games/game2/ChainHelpModal';
import { ChainPage } from './games/game2/ChainPage';
import { useChainStore } from './games/game2/store';
import { HelpModal } from './games/wordle/HelpModal';
import { WelcomeDemoModal } from './games/wordle/WelcomeDemoModal';
import { WordlePage } from './games/wordle/WordlePage';
import { useWordleStore } from './games/wordle/store';
import { useI18n } from './i18n';
import { ReviewPage } from './review/ReviewPage';

const WELCOME_SEEN_KEY = 'flagsle_welcome_demo_seen_v1';

function hasSeenWelcomeDemo(): boolean {
  try {
    return typeof window !== 'undefined' && window.localStorage.getItem(WELCOME_SEEN_KEY) === '1';
  } catch {
    return false;
  }
}

function markWelcomeDemoSeen(): void {
  try {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(WELCOME_SEEN_KEY, '1');
    }
  } catch {
    // ignore storage errors
  }
}

function AppShell() {
  const { t, locale } = useI18n();
  const [helpOpen, setHelpOpen] = useState(false);
  const [bugReportOpen, setBugReportOpen] = useState(false);
  const location = useLocation();
  const isWordle = location.pathname === '/' || location.pathname === '/wordle';
  const isGame2 = location.pathname === '/flag-chain' || location.pathname === '/oyun2';
  const isGame3 =
    location.pathname === '/country-guesser' ||
    location.pathname === '/country-flagsle' ||
    location.pathname === '/country-wordle' ||
    location.pathname === '/oyun3';
  const [welcomeOpen, setWelcomeOpen] = useState(() => isWordle && !hasSeenWelcomeDemo());

  const handleCloseWelcome = () => {
    markWelcomeDemoSeen();
    setWelcomeOpen(false);
  };

  const mode = useGameModeStore((s) => s.mode);
  const daily = useGameModeStore((s) => s.daily);
  const justUnlockedNotice = useGameModeStore((s) => s.justUnlockedNotice);
  const dismissUnlockNotice = useGameModeStore((s) => s.dismissUnlockNotice);
  const fetchDailyFromApi = useGameModeStore((s) => s.fetchDailyFromApi);

  useEffect(() => {
    void fetchDailyFromApi();
  }, [fetchDailyFromApi]);

  useEffect(() => {
    useWordleStore.getState().syncMode(mode, daily);
    useChainStore.getState().syncMode(mode, daily);
    useCountryWordleStore.getState().syncMode(mode, daily);
  }, [mode, daily]);

  useEffect(() => {
    const pageTitle = isGame2
      ? t('meta.pages.chain.title')
      : isGame3
        ? t('meta.pages.countryWordle.title')
        : t('meta.pages.wordle.title');
    const pageDesc = isGame2
      ? t('meta.pages.chain.description')
      : isGame3
        ? t('meta.pages.countryWordle.description')
        : t('meta.pages.wordle.description');

    document.title = pageTitle;
    const descEl = document.querySelector('meta[name="description"]');
    if (descEl) {
      descEl.setAttribute('content', pageDesc);
    }
  }, [isGame2, isGame3, locale, t]);

  useEffect(() => {
    if (!justUnlockedNotice) return;
    const timer = window.setTimeout(() => {
      dismissUnlockNotice();
    }, 4000);
    return () => window.clearTimeout(timer);
  }, [justUnlockedNotice, dismissUnlockNotice]);

  return (
    <div className="min-h-screen flex flex-col bg-[#f6f1e7] text-[#22201d]">
      <Navbar
        onOpenHelp={() => setHelpOpen(true)}
        onOpenBugReport={() => setBugReportOpen(true)}
      />

      {justUnlockedNotice && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-2xl bg-[#22201d] text-[#fffdf9] shadow-xl border border-[#4f4940] flex items-center gap-2.5 text-sm font-semibold animate-tile">
          <InfinityIcon className="w-4 h-4 text-[#de9e24] shrink-0" />
          <span>{t('mode.endlessUnlockedToast')}</span>
          <button
            type="button"
            onClick={dismissUnlockNotice}
            aria-label={t('bugReport.closeAria')}
            className="p-0.5 rounded-md hover:bg-white/10 text-[#cfc3ac] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <div className="flex-1">
        <Routes>
          <Route path="/" element={<WordlePage />} />
          <Route path="/wordle" element={<WordlePage />} />
          <Route path="/flag-chain" element={<ChainPage />} />
          <Route path="/country-guesser" element={<CountryWordlePage />} />
          <Route path="/country-flagsle" element={<Navigate to="/country-guesser" replace />} />
          <Route path="/country-wordle" element={<Navigate to="/country-guesser" replace />} />
          <Route path="/oyun2" element={<Navigate to="/flag-chain" replace />} />
          <Route path="/oyun3" element={<Navigate to="/country-guesser" replace />} />
          {import.meta.env.DEV && <Route path="/review" element={<ReviewPage />} />}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
      {isGame2 ? (
        <ChainHelpModal open={helpOpen} onClose={() => setHelpOpen(false)} />
      ) : isGame3 ? (
        <CountryHelpModal open={helpOpen} onClose={() => setHelpOpen(false)} />
      ) : (
        <HelpModal
          open={helpOpen}
          onClose={() => setHelpOpen(false)}
          onOpenDemo={() => setWelcomeOpen(true)}
        />
      )}
      <WelcomeDemoModal open={welcomeOpen} onClose={handleCloseWelcome} />
      <BugReportModal open={bugReportOpen} onClose={() => setBugReportOpen(false)} />
    </div>
  );
}

export function App() {
  return (
    <BrowserRouter>
      <AppShell />
    </BrowserRouter>
  );
}
