import { CountryComparisonBoard } from './CountryComparisonBoard';
import { CountryGuessInput } from './CountryGuessInput';
import { CountryReferenceDrawer } from './CountryReferenceDrawer';
import { CountryResultBanner } from './CountryResultBanner';

export function CountryWordlePage() {
  return (
    <main className="max-w-[1360px] mx-auto px-3 sm:px-6 py-3.5 sm:py-6 space-y-3.5 sm:space-y-5">
      <CountryResultBanner />
      <CountryGuessInput />
      <CountryComparisonBoard />
      <CountryReferenceDrawer />
    </main>
  );
}
