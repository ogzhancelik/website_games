import { CountryComparisonBoard } from './CountryComparisonBoard';
import { CountryGuessInput } from './CountryGuessInput';
import { CountryReferenceDrawer } from './CountryReferenceDrawer';
import { CountryResultBanner } from './CountryResultBanner';

export function CountryWordlePage() {
  return (
    <main className="max-w-[1360px] mx-auto px-3 sm:px-6 py-3.5 sm:py-6 flex flex-col gap-3.5 sm:gap-5">
      <CountryGuessInput />
      <div className="flex flex-col gap-3.5 sm:gap-5">
        <CountryResultBanner className="order-2 md:order-1" />
        <div className="order-1 md:order-2">
          <CountryComparisonBoard />
        </div>
      </div>
      <CountryReferenceDrawer />
    </main>
  );
}
