import { ComparisonBoard } from './ComparisonBoard';
import { FlagReferenceDrawer } from './FlagReferenceDrawer';
import { GuessInput } from './GuessInput';
import { HintPanel } from './HintPanel';
import { ResultBanner } from './ResultBanner';

export function WordlePage() {
  return (
    <main className="max-w-[1360px] mx-auto px-3 sm:px-6 py-3.5 sm:py-6 flex flex-col gap-3.5 sm:gap-5">
      <GuessInput />
      <div className="flex flex-col gap-3.5 sm:gap-5">
        <ResultBanner className="order-2 lg:order-1" />
        <div className="order-1 lg:order-2">
          <ComparisonBoard />
        </div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-[380px_minmax(0,1fr)] xl:grid-cols-[420px_minmax(0,1fr)] gap-3.5 sm:gap-5 items-start">
        <HintPanel />
        <FlagReferenceDrawer />
      </div>
    </main>
  );
}
