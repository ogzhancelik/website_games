import { AlertCircle, Search, Undo2 } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { canLinkFlags } from '../../core/flagChain';
import { ALL_FLAGS } from '../../core/flags';
import { isSecretUnlockQuery, useGameModeStore } from '../../core/gameMode';
import { searchFlags } from '../../core/search';
import { getCountryName as getCountryNameForLocale, useI18n } from '../../i18n';
import { useChainStore, type ChainError } from './store';

export function ChainInput() {
  const { locale, t, getCountryName, getContinentLabel } = useI18n();
  const { start, target, steps, status, error, submitStep, undoLastStep, clearError } =
    useChainStore();
  const unlockEndless = useGameModeStore((s) => s.unlockEndless);
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const skipNextFocusOpenRef = useRef(false);
  const keyboardNavRef = useRef(false);

  const currentFlag = steps.length > 0 ? steps[steps.length - 1].flag : start;

  const excluded = useMemo(() => {
    const set = new Set<string>([start.code]);
    if (!canLinkFlags(start, target)) {
      set.add(target.code);
    }
    for (const s of steps) set.add(s.flag.code);
    return set;
  }, [start, target, steps]);

  const results = useMemo(
    () => searchFlags(ALL_FLAGS, query, excluded, ALL_FLAGS.length, locale),
    [query, excluded, locale],
  );

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  useEffect(() => {
    if (!open || !keyboardNavRef.current) return;
    keyboardNavRef.current = false;
    const list = listRef.current;
    const item = list?.children[activeIndex] as HTMLElement | undefined;
    if (!list || !item) return;

    const itemTop = item.offsetTop;
    const itemBottom = itemTop + item.offsetHeight;
    if (itemTop < list.scrollTop) {
      list.scrollTop = itemTop;
    } else if (itemBottom > list.scrollTop + list.clientHeight) {
      list.scrollTop = itemBottom - list.clientHeight;
    }
  }, [activeIndex, open]);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  if (status !== 'playing') return null;

  const formatError = (err: ChainError | null): string | null => {
    if (!err) return null;
    if (err.type === 'already_used') {
      return t('chain.errors.alreadyUsed', { country: getCountryName(err.flagCode) });
    }
    if (err.type === 'no_shared_features') {
      return t('chain.errors.noSharedFeatures', {
        country: getCountryName(err.flagCode),
        current: getCountryName(err.currentFlagCode),
      });
    }
    const categoryLabel =
      err.category === 'color'
        ? t('chain.errors.categoryColor')
        : err.category === 'layout'
          ? t('chain.errors.categoryLayout')
          : t('chain.errors.categorySymbol');
    return t('chain.errors.onlyOneCategory', {
      country: getCountryName(err.flagCode),
      category: categoryLabel,
    });
  };

  const errorMessage = formatError(error);

  const choose = (code: string) => {
    const ok = submitStep(code);
    if (ok) {
      setQuery('');
      setOpen(false);
    } else {
      setOpen(false);
    }
    if (document.activeElement !== inputRef.current) {
      skipNextFocusOpenRef.current = true;
      inputRef.current?.focus();
    }
  };

  return (
    <div ref={containerRef} className="relative max-w-2xl mx-auto w-full space-y-2">
      <div className="flex items-center gap-2">
        <div
          className={`flex-1 flex items-center bg-[#fffdf9] border-2 rounded-2xl px-4 py-2.5 shadow-xs transition-colors ${
            errorMessage
              ? 'border-[#c44932] focus-within:border-[#9e3521]'
              : 'border-[#cfc3ac] focus-within:border-[#22201d]'
          }`}
        >
          <Search className="w-5 h-5 text-[#8a8073] shrink-0 mr-3" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onFocus={() => {
              if (skipNextFocusOpenRef.current) {
                skipNextFocusOpenRef.current = false;
                return;
              }
              setOpen(true);
            }}
            onClick={() => {
              setOpen(true);
            }}
            onChange={(e) => {
              const val = e.target.value;
              if (isSecretUnlockQuery(val)) {
                unlockEndless();
                setQuery('');
                setOpen(false);
                clearError();
                return;
              }
              setQuery(val);
              setOpen(true);
              clearError();
            }}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') {
                e.preventDefault();
                keyboardNavRef.current = true;
                setOpen(true);
                setActiveIndex((prev) => (results.length ? (prev + 1) % results.length : 0));
              } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                keyboardNavRef.current = true;
                setOpen(true);
                setActiveIndex((prev) =>
                  results.length ? (prev - 1 + results.length) % results.length : 0,
                );
              } else if (e.key === 'Enter') {
                e.preventDefault();
                if (open && results[activeIndex]) {
                  choose(results[activeIndex].code);
                }
              } else if (e.key === 'Escape') {
                setOpen(false);
              }
            }}
            placeholder={t('chain.input.placeholder', {
              country: getCountryName(currentFlag.code),
            })}
            className="w-full bg-transparent text-[#22201d] placeholder-[#9a9083] text-base font-medium focus:outline-none"
            autoComplete="off"
          />
          <span className="ml-3 shrink-0 text-xs font-bold px-2.5 py-1 rounded-lg bg-[#ede5d5] text-[#595248]">
            {t('chain.input.moveCounter', {
              count: steps.filter((s) => !s.autoCompleted).length + 1,
            })}
          </span>
        </div>

        {steps.length > 0 && (
          <button
            type="button"
            onClick={undoLastStep}
            className="px-3.5 py-3 rounded-2xl bg-[#fffdf9] hover:bg-[#ede5d5] border-2 border-[#cfc3ac] text-[#22201d] text-sm font-semibold flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
            title={t('chain.input.undoTitle')}
          >
            <Undo2 className="w-4 h-4" />
            <span className="hidden sm:inline">{t('chain.input.undo')}</span>
          </button>
        )}
      </div>

      {errorMessage && (
        <div className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#fbeae5] border border-[#e3b5a8] text-[#9e3521] text-sm font-medium animate-tile">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {open && results.length > 0 && (
        <ul
          ref={listRef}
          className="absolute left-0 right-0 mt-1 bg-[#fffdf9] border border-[#cfc3ac] rounded-2xl shadow-xl overflow-hidden z-40 max-h-80 overflow-y-auto"
        >
          {results.map((flag, idx) => {
            const active = idx === activeIndex;
            const isTarget = flag.code === target.code;
            const localName = getCountryName(flag.code);
            const enName = getCountryNameForLocale(flag.code, 'en');
            return (
              <li key={flag.code}>
                <button
                  type="button"
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => choose(flag.code)}
                  className={`w-full px-4 py-2.5 flex items-center justify-between text-left transition-colors cursor-pointer ${
                    active ? 'bg-[#ede5d5]' : 'hover:bg-[#f6f1e7]'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <img
                      src={flag.image}
                      alt={localName}
                      loading="lazy"
                      className="w-8 h-6 object-cover rounded-sm border border-[#dfd5c2] shadow-2xs bg-[#f6f1e7]"
                    />
                    <div>
                      <div className="font-semibold text-sm text-[#22201d] flex items-center gap-2">
                        <span>{localName}</span>
                        {isTarget && (
                          <span className="text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-[#2d7a4d] text-white">
                            {t('chain.target')}
                          </span>
                        )}
                      </div>
                      {locale !== 'en' && enName !== localName && (
                        <div className="text-xs text-[#8a8073]">{enName}</div>
                      )}
                    </div>
                  </div>
                  <span className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-[#f6f1e7] border border-[#dfd5c2] text-[#6b6359]">
                    {getContinentLabel(flag.continent)}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}

      {open && results.length === 0 && (
        <div className="absolute left-0 right-0 mt-1 bg-[#fffdf9] border border-[#cfc3ac] rounded-2xl p-4 text-center text-sm text-[#6b6359] shadow-lg z-40">
          {t('chain.input.noResults')}
        </div>
      )}
    </div>
  );
}
