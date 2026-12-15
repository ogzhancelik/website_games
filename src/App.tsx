import { useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { Game2Placeholder } from './games/game2/Game2Placeholder';
import { HelpModal } from './games/wordle/HelpModal';
import { WordlePage } from './games/wordle/WordlePage';
import { ReviewPage } from './review/ReviewPage';

export function App() {
  const [helpOpen, setHelpOpen] = useState(false);

  return (
    <BrowserRouter>
      <div className="min-h-screen flex flex-col bg-[#f6f1e7] text-[#22201d]">
        <Navbar onOpenHelp={() => setHelpOpen(true)} />
        <div className="flex-1">
          <Routes>
            <Route path="/" element={<WordlePage />} />
            <Route path="/wordle" element={<WordlePage />} />
            <Route path="/oyun2" element={<Game2Placeholder />} />
            {import.meta.env.DEV && <Route path="/review" element={<ReviewPage />} />}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
        <HelpModal open={helpOpen} onClose={() => setHelpOpen(false)} />
      </div>
    </BrowserRouter>
  );
}
