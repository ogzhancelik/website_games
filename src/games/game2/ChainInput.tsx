import { AlertCircle, Search, Undo2 } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { canLinkFlags } from '../../core/flagChain';
import { ALL_FLAGS } from '../../core/flags';
import { CONTINENT_LABELS } from '../../core/labels';
import { searchFlags } from '../../core/search';
import { useChainStore } from './store';

export function ChainInput() {
  const { start, target, steps, status, errorMessage, submitStep, undoLastStep, clearError } =
    useChainStore();
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const currentFlag = steps.length > 0 ? steps[steps.length - 1].flag : start;

  const excluded = useMemo(() => {
    const set = new Set<string>([start.code]);
    if (!canLinkFlags(start, target)) {
      set.add(target.code);
    }
    for (const s of steps) set.add(s.flag.code);
    return set;
  }, [start, target, steps]);

  const hasQuery = query.trim().length > 0;

  const results = useMemo(
    () => (hasQuery ? searchFlags(ALL_FLAGS, query, excluded, ALL_FLAGS.length) : []),
    [hasQuery, query, excluded],
  );

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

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

  const choose = (code: string) => {
    const ok = submitStep(code);
    if (ok) {
      setQuery('');
      setOpen(false);
    } else {
      setOpen(false);
    }
    inputRef.current?.focus();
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
              if (query.trim().length > 0) setOpen(true);
            }}
            onChange={(e) => {
              const val = e.target.value;
              setQuery(val);
              setOpen(val.trim().length > 0);
              clearError();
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
            placeholder={`${currentFlag.names.tr} ile en az 2 kategoride (renk/biçim/sembol) ortak ülke yazın...`}
            className="w-full bg-transparent text-[#22201d] placeholder-[#9a9083] text-base font-medium focus:outline-none"
            autoComplete="off"
          />
          <span className="ml-3 shrink-0 text-xs font-bold px-2.5 py-1 rounded-lg bg-[#ede5d5] text-[#595248]">
            Hamle {steps.filter((s) => !s.autoCompleted).length + 1}
          </span>
        </div>

        {steps.length > 0 && (
          <button
            type="button"
            onClick={undoLastStep}
            className="px-3.5 py-3 rounded-2xl bg-[#fffdf9] hover:bg-[#ede5d5] border-2 border-[#cfc3ac] text-[#22201d] text-sm font-semibold flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
            title="Son adımı geri al"
          >
            <Undo2 className="w-4 h-4" />
            <span className="hidden sm:inline">Geri Al</span>
          </button>
        )}
      </div>

      {errorMessage && (
        <div className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#fbeae5] border border-[#e3b5a8] text-[#9e3521] text-sm font-medium animate-tile">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {open && hasQuery && results.length > 0 && (
        <ul className="absolute left-0 right-0 mt-1 bg-[#fffdf9] border border-[#cfc3ac] rounded-2xl shadow-xl overflow-hidden z-40 max-h-80 overflow-y-auto">
          {results.map((flag, idx) => {
            const active = idx === activeIndex;
            const isTarget = flag.code === target.code;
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
                      alt={flag.names.tr}
                      className="w-9 h-6 object-cover rounded-sm border border-[#dfd5c2] shadow-2xs bg-[#f6f1e7]"
                    />
                    <div>
                      <div className="font-semibold text-sm text-[#22201d] flex items-center gap-2">
                        <span>{flag.names.tr}</span>
                        {isTarget && (
                          <span className="text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-[#2d7a4d] text-white">
                            Hedef
                          </span>
                        )}
                      </div>
                      {flag.names.en !== flag.names.tr && (
                        <div className="text-xs text-[#8a8073]">{flag.names.en}</div>
                      )}
                    </div>
                  </div>
                  <span className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-[#f6f1e7] border border-[#dfd5c2] text-[#6b6359]">
                    {CONTINENT_LABELS[flag.continent]}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}

      {open && hasQuery && results.length === 0 && (
        <div className="absolute left-0 right-0 mt-1 bg-[#fffdf9] border border-[#cfc3ac] rounded-2xl p-4 text-center text-sm text-[#6b6359] shadow-lg z-40">
          Eşleşen veya henüz kullanılmamış ülke bulunamadı.
        </div>
      )}
    </div>
  );
}
