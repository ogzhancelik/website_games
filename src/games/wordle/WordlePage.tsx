import { ComparisonBoard } from './ComparisonBoard';
import { FlagReferenceDrawer } from './FlagReferenceDrawer';
import { GuessInput } from './GuessInput';
import { HintPanel } from './HintPanel';
import { ResultBanner } from './ResultBanner';

export function WordlePage() {
  return (
    <main className="max-w-[1360px] mx-auto px-6 py-6 space-y-5">
      <ResultBanner />
      <GuessInput />
      <ComparisonBoard />
      <HintPanel />
      <FlagReferenceDrawer />
    </main>
  );
}
