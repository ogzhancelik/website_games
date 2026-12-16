import { BookOpen, ChevronDown, ChevronUp, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { ALL_COUNTRIES, getCountryFlagUrl } from '../../core/countries';
import { normalizeQuery } from '../../core/search';
import type { Continent } from '../../core/types';
import {
  getCountryName as getCountryNameForLocale,
  SUPPORTED_LOCALES,
  useI18n,
} from '../../i18n';
import { useCountryWordleStore } from './store';

const CONTINENTS: Continent[] = [
  'europe',
  'asia',
  'africa',
  'north_america',
  'south_america',
  'oceania',
];

export function CountryReferenceDrawer() {
  const { locale, t, getCountryName, getContinentLabel } = useI18n();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [continent, setContinent] = useState<'all' | Continent>('all');
  const guesses = useCountryWordleStore((s) => s.guesses);

  const guessedCodes = useMemo(() => new Set(guesses.map((g) => g.country.code)), [guesses]);

  const sortedCountries = useMemo(
    () =>
      ALL_COUNTRIES.slice().sort((a, b) =>
        getCountryNameForLocale(a.code, locale).localeCompare(
          getCountryNameForLocale(b.code, locale),
          locale,
        ),
      ),
    [locale],
  );

  const filtered = useMemo(() => {
    const q = normalizeQuery(query);
    return sortedCountries.filter((c) => {
      if (continent !== 'all' && c.continent !== continent) return false;
      if (!q) return true;
      return (
        SUPPORTED_LOCALES.some((loc) =>
          normalizeQuery(getCountryNameForLocale(c.code, loc)).includes(q),
        ) || c.aliases.some((a) => normalizeQuery(a).includes(q))
      );
    });
  }, [sortedCountries, query, continent]);

  return (
    <section className="max-w-[1120px] mx-auto bg-[#fffdf9] border border-[#dfd5c2] rounded-2xl shadow-2xs overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="w-full px-4 sm:px-5 py-3.5 sm:py-4 flex items-center justify-between gap-2 text-left hover:bg-[#fbf7ef] transition-colors cursor-pointer"
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <BookOpen className="w-4 h-4 text-[#6b6359] shrink-0" />
          <div className="flex flex-col sm:flex-row sm:items-center sm:gap-2.5 min-w-0">
            <span className="font-display text-sm sm:text-base font-bold text-[#22201d]">
              {t('countryWordle.drawer.title', { count: filtered.length })}
            </span>
            <span className="text-[11px] sm:text-xs text-[#8a8073]">
              {open ? t('countryWordle.drawer.hideHint') : t('countryWordle.drawer.browseHint')}
            </span>
          </div>
        </div>
        {open ? (
          <ChevronUp className="w-5 h-5 text-[#6b6359] shrink-0" />
        ) : (
          <ChevronDown className="w-5 h-5 text-[#6b6359] shrink-0" />
        )}
      </button>

      {open && (
        <div className="border-t border-[#ece4d4] p-3.5 sm:p-5 space-y-3.5 sm:space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2.5 sm:gap-3">
            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-[#8a8073] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t('countryWordle.drawer.searchPlaceholder')}
                className="w-full pl-9 pr-3 py-2 sm:py-1.5 rounded-xl bg-[#f6f1e7] border border-[#dfd5c2] text-base sm:text-sm font-medium focus:outline-none focus:border-[#22201d]"
              />
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setContinent('all')}
                className={`px-2.5 py-1.5 sm:py-1 rounded-lg text-xs font-semibold border cursor-pointer transition-colors ${
                  continent === 'all'
                    ? 'bg-[#22201d] text-[#fffdf9] border-[#22201d]'
                    : 'bg-[#f6f1e7] text-[#595248] border-[#dfd5c2] hover:bg-[#ede5d5]'
                }`}
              >
                {t('countryWordle.drawer.allContinents')}
              </button>
              {CONTINENTS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setContinent(c)}
                  className={`px-2.5 py-1.5 sm:py-1 rounded-lg text-xs font-semibold border cursor-pointer transition-colors ${
                    continent === c
                      ? 'bg-[#22201d] text-[#fffdf9] border-[#22201d]'
                      : 'bg-[#f6f1e7] text-[#595248] border-[#dfd5c2] hover:bg-[#ede5d5]'
                  }`}
                >
                  {getContinentLabel(c)}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2 sm:gap-2.5 max-h-[420px] sm:max-h-[520px] overflow-y-auto pr-0.5 sm:pr-1">
            {filtered.map((country) => {
              const tried = guessedCodes.has(country.code);
              const name = getCountryName(country.code);
              return (
                <div
                  key={country.code}
                  className={`rounded-xl border p-2 sm:p-2.5 flex items-center gap-2 sm:gap-2.5 transition-opacity ${
                    tried
                      ? 'bg-[#f3ede1] border-[#dfd5c2] opacity-55'
                      : 'bg-[#fffdf9] border-[#e4dccb]'
                  }`}
                >
                  <img
                    src={getCountryFlagUrl(country.code)}
                    alt={name}
                    loading="lazy"
                    className="w-9 sm:w-11 aspect-[4/3] object-cover rounded-sm border border-[#dfd5c2] shrink-0 bg-[#f6f1e7]"
                  />
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-[#22201d] truncate" title={name}>
                      {name}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
