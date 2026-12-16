import { Search } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { ALL_COUNTRIES, COUNTRY_MAX_GUESSES, getCountryFlagUrl } from '../../core/countries';
import { isSecretUnlockQuery, useGameModeStore } from '../../core/gameMode';
import { searchCountries } from '../../core/search';
import { getCountryName as getCountryNameForLocale, useI18n } from '../../i18n';
import { useCountryWordleStore } from './store';

export function CountryGuessInput() {
  const { locale, t, getCountryName, getContinentLabel } = useI18n();
  const { guesses, status, submitGuess } = useCountryWordleStore();
  const unlockEndless = useGameModeStore((s) => s.unlockEndless);
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const excluded = useMemo(() => new Set(guesses.map((g) => g.country.code)), [guesses]);
  const hasQuery = query.trim().length > 0;

  const results = useMemo(
    () => (hasQuery ? searchCountries(ALL_COUNTRIES, query, excluded, ALL_COUNTRIES.length, locale) : []),
    [hasQuery, query, excluded, locale],
  );

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  useEffect(() => {
    function handleOutside(e: PointerEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener('pointerdown', handleOutside);
    return () => document.removeEventListener('pointerdown', handleOutside);
  }, []);

  if (status !== 'playing') return null;

  const choose = (code: string) => {
    submitGuess(code);
    setQuery('');
    setOpen(false);
    if (typeof window !== 'undefined' && window.matchMedia('(pointer: fine)').matches) {
      inputRef.current?.focus();
    } else {
      inputRef.current?.blur();
    }
  };

  return (
    <div className="sticky top-14 sm:top-16 md:static z-20 -mx-3 px-3 py-2 sm:-mx-6 sm:px-6 md:mx-0 md:px-0 md:py-0 bg-[#f6f1e7]/95 backdrop-blur-sm md:bg-transparent md:backdrop-blur-none">
      <div ref={containerRef} className="relative max-w-xl mx-auto w-full">
        <div className="flex items-center bg-[#fffdf9] border-2 border-[#cfc3ac] focus-within:border-[#22201d] rounded-2xl px-3 sm:px-4 py-2 sm:py-2.5 shadow-xs transition-colors">
          <Search className="w-4 h-4 sm:w-5 sm:h-5 text-[#8a8073] shrink-0 mr-2.5 sm:mr-3" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            enterKeyHint="search"
            autoCorrect="off"
            spellCheck={false}
            onFocus={() => {
              if (query.trim().length > 0) setOpen(true);
            }}
            onChange={(e) => {
              const val = e.target.value;
              if (isSecretUnlockQuery(val)) {
                unlockEndless();
                setQuery('');
                setOpen(false);
                return;
              }
              setQuery(val);
              setOpen(val.trim().length > 0);
            }}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') {
                e.preventDefault();
                setOpen(true);
                setActiveIndex((prev) => (results.length ? (prev + 1) % results.length : 0));
              } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                setOpen(true);
                setActiveIndex((prev) =>
                  results.length ? (prev - 1 + results.length) % results.length : 0,
                );
              } else if (e.key === 'Enter') {
                e.preventDefault();
                if (results[activeIndex]) {
                  choose(results[activeIndex].code);
                }
              } else if (e.key === 'Escape') {
                setOpen(false);
              }
            }}
            placeholder={t('countryWordle.input.placeholder')}
            className="w-full min-w-0 bg-transparent text-[#22201d] placeholder-[#9a9083] text-base font-medium focus:outline-none"
            autoComplete="off"
          />
          <span className="ml-2 sm:ml-3 shrink-0 text-xs font-bold px-2 sm:px-2.5 py-1 rounded-lg bg-[#ede5d5] text-[#595248] whitespace-nowrap">
            <span className="sm:hidden">
              {guesses.length + 1}/{COUNTRY_MAX_GUESSES}
            </span>
            <span className="hidden sm:inline">
              {t('countryWordle.input.guessCounter', {
                current: guesses.length + 1,
                max: COUNTRY_MAX_GUESSES,
              })}
            </span>
          </span>
        </div>

        {open && hasQuery && results.length > 0 && (
          <ul className="absolute left-0 right-0 mt-1.5 sm:mt-2 bg-[#fffdf9] border border-[#cfc3ac] rounded-2xl shadow-xl overflow-hidden z-40 max-h-64 sm:max-h-80 overflow-y-auto overscroll-contain">
            {results.map((country, idx) => {
              const active = idx === activeIndex;
              const localName = getCountryName(country.code);
              const enName = getCountryNameForLocale(country.code, 'en');
              return (
                <li key={country.code}>
                  <button
                    type="button"
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={() => choose(country.code)}
                    className={`w-full px-3 sm:px-4 py-3 sm:py-2.5 flex items-center justify-between gap-2 text-left transition-colors cursor-pointer ${
                      active ? 'bg-[#ede5d5]' : 'hover:bg-[#f6f1e7]'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                      <img
                        src={getCountryFlagUrl(country.code)}
                        alt={localName}
                        className="w-8 h-6 object-cover rounded-sm border border-[#dfd5c2] shadow-2xs bg-[#f6f1e7] shrink-0"
                      />
                      <div className="min-w-0">
                        <div className="font-semibold text-sm text-[#22201d] truncate">
                          {localName}
                        </div>
                        {locale !== 'en' && enName !== localName && (
                          <div className="text-xs text-[#8a8073] truncate">{enName}</div>
                        )}
                      </div>
                    </div>
                    <span className="shrink-0 text-[11px] sm:text-xs font-medium px-2 sm:px-2.5 py-0.5 rounded-full bg-[#f6f1e7] border border-[#dfd5c2] text-[#6b6359]">
                      {getContinentLabel(country.continent)}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}

        {open && hasQuery && results.length === 0 && (
          <div className="absolute left-0 right-0 mt-2 bg-[#fffdf9] border border-[#cfc3ac] rounded-2xl p-4 text-center text-sm text-[#6b6359] shadow-lg z-40">
            {t('countryWordle.input.noResults')}
          </div>
        )}
      </div>
    </div>
  );
}
