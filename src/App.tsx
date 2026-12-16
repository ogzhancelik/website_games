import { useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { CountryHelpModal } from './games/country-wordle/CountryHelpModal';
import { CountryWordlePage } from './games/country-wordle/CountryWordlePage';
import { ChainHelpModal } from './games/game2/ChainHelpModal';
import { ChainPage } from './games/game2/ChainPage';
import { HelpModal } from './games/wordle/HelpModal';
import { WordlePage } from './games/wordle/WordlePage';
import { ReviewPage } from './review/ReviewPage';

function AppShell() {
  const [helpOpen, setHelpOpen] = useState(false);
  const location = useLocation();
  const isGame2 = location.pathname === '/oyun2';
  const isGame3 = location.pathname === '/oyun3';

  return (
    <div className="min-h-screen flex flex-col bg-[#f6f1e7] text-[#22201d]">
      <Navbar onOpenHelp={() => setHelpOpen(true)} />
      <div className="flex-1">
        <Routes>
          <Route path="/" element={<WordlePage />} />
          <Route path="/wordle" element={<WordlePage />} />
          <Route path="/oyun2" element={<ChainPage />} />
          <Route path="/oyun3" element={<CountryWordlePage />} />
          {import.meta.env.DEV && <Route path="/review" element={<ReviewPage />} />}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
      {isGame2 ? (
        <ChainHelpModal open={helpOpen} onClose={() => setHelpOpen(false)} />
      ) : isGame3 ? (
        <CountryHelpModal open={helpOpen} onClose={() => setHelpOpen(false)} />
      ) : (
        <HelpModal open={helpOpen} onClose={() => setHelpOpen(false)} />
      )}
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
