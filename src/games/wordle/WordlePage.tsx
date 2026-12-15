import { ComparisonBoard } from './ComparisonBoard';
import { FlagReferenceDrawer } from './FlagReferenceDrawer';
import { GuessInput } from './GuessInput';
import { HintPanel } from './HintPanel';
import { ResultBanner } from './ResultBanner';

export function WordlePage() {
  return (
    <main className="max-w-[1360px] mx-auto px-3 sm:px-6 py-3.5 sm:py-6 space-y-3.5 sm:space-y-5">
      <ResultBanner />
      <GuessInput />
      <ComparisonBoard />
      <HintPanel />
      <FlagReferenceDrawer />
    </main>
  );
}
