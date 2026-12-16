import { Check, Download, Play, Save, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ALL_FLAGS } from '../core/flags';
import { ALL_COLORS, ALL_LAYOUTS, ALL_SYMBOLS, COLOR_META } from '../core/labels';
import { normalizeQuery } from '../core/search';
import type { Flag, FlagColor, FlagSymbol, Layout } from '../core/types';
import { useWordleStore } from '../games/wordle/store';
import { getCountryName as getCountryNameForLocale, SUPPORTED_LOCALES, useI18n } from '../i18n';

type SaveStatus =
  | { type: 'saved' }
  | { type: 'error'; error: string }
  | { type: 'save_error'; error: string }
  | null;

export function ReviewPage() {
  const {
    t,
    getCountryName,
    getColorLabel,
    getLayoutLabel,
    getSymbolLabel,
    getContinentLabel,
    getSubregionLabel,
  } = useI18n();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const startNewGame = useWordleStore((s) => s.startNewGame);

  const [flags, setFlags] = useState<Flag[]>(() => structuredClone(ALL_FLAGS));
  const [query, setQuery] = useState(() => searchParams.get('q') ?? '');
  const [layoutFilter, setLayoutFilter] = useState<string>('all');
  const [symbolFilter, setSymbolFilter] = useState<string>('all');
  const [selectedCode, setSelectedCode] = useState<string | null>(() => searchParams.get('q'));
  const [saveStatus, setSaveStatus] = useState<SaveStatus>(null);

  const filtered = useMemo(() => {
    const q = normalizeQuery(query);
    return flags.filter((f) => {
      if (layoutFilter !== 'all' && !f.layouts.includes(layoutFilter as Layout)) return false;
      if (symbolFilter === 'none' && f.symbols.length > 0) return false;
      if (
        symbolFilter !== 'all' &&
        symbolFilter !== 'none' &&
        !f.symbols.includes(symbolFilter as FlagSymbol)
      ) {
        return false;
      }
      if (!q) return true;
      return (
        f.code.includes(q) ||
        SUPPORTED_LOCALES.some((loc) =>
          normalizeQuery(getCountryNameForLocale(f.code, loc)).includes(q),
        )
      );
    });
  }, [flags, query, layoutFilter, symbolFilter]);

  const selectedFlag = useMemo(
    () => flags.find((f) => f.code === selectedCode) ?? filtered[0] ?? null,
    [flags, selectedCode, filtered],
  );

  const updateFlag = (code: string, updater: (prev: Flag) => Flag) => {
    setFlags((prev) => prev.map((f) => (f.code === code ? updater(f) : f)));
    setSaveStatus(null);
  };

  const handleSaveToDisk = async () => {
    try {
      const res = await fetch('/__dev/save-flags', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(flags),
      });
      const json = await res.json();
      if (json.ok) {
        setSaveStatus({ type: 'saved' });
      } else {
        setSaveStatus({ type: 'error', error: String(json.error) });
      }
    } catch (err) {
      setSaveStatus({ type: 'save_error', error: String(err) });
    }
  };

  const handleDownloadJson = () => {
    const blob = new Blob([JSON.stringify(flags, null, 2) + '\n'], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'flags.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const saveMessage =
    saveStatus?.type === 'saved'
      ? t('review.savedMessage')
      : saveStatus?.type === 'error'
        ? t('review.errorMessage', { error: saveStatus.error })
        : saveStatus?.type === 'save_error'
          ? t('review.saveErrorMessage', { error: saveStatus.error })
          : null;

  return (
    <main className="max-w-[1360px] mx-auto px-6 py-6 space-y-5">
      {/* Top Toolbar */}
      <div className="bg-[#fffdf9] border border-[#dfd5c2] rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-[#8a8073] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t('review.searchPlaceholder')}
              className="pl-9 pr-3 py-1.5 rounded-xl bg-[#f6f1e7] border border-[#dfd5c2] text-sm font-medium focus:outline-none focus:border-[#22201d]"
            />
          </div>

          <select
            value={layoutFilter}
            onChange={(e) => setLayoutFilter(e.target.value)}
            className="px-3 py-1.5 rounded-xl bg-[#f6f1e7] border border-[#dfd5c2] text-sm font-medium"
          >
            <option value="all">{t('review.allLayouts')}</option>
            {ALL_LAYOUTS.map((l) => (
              <option key={l} value={l}>
                {getLayoutLabel(l)}
              </option>
            ))}
          </select>

          <select
            value={symbolFilter}
            onChange={(e) => setSymbolFilter(e.target.value)}
            className="px-3 py-1.5 rounded-xl bg-[#f6f1e7] border border-[#dfd5c2] text-sm font-medium"
          >
            <option value="all">{t('review.allSymbols')}</option>
            <option value="none">{t('review.noSymbols')}</option>
            {ALL_SYMBOLS.map((s) => (
              <option key={s} value={s}>
                {getSymbolLabel(s)}
              </option>
            ))}
          </select>

          <span className="text-xs font-bold text-[#6b6359]">
            {t('review.shown', { shown: filtered.length, total: flags.length })}
          </span>
        </div>

        <div className="flex items-center gap-2.5">
          {saveMessage && (
            <span className="text-xs font-bold text-[#2d7a4d] bg-[#e3f3e9] px-3 py-1.5 rounded-lg">
              {saveMessage}
            </span>
          )}
          <button
            type="button"
            onClick={handleDownloadJson}
            className="px-3.5 py-2 rounded-xl bg-[#f6f1e7] hover:bg-[#ede5d5] border border-[#dfd5c2] text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            {t('review.downloadJson')}
          </button>
          <button
            type="button"
            onClick={handleSaveToDisk}
            className="px-4 py-2 rounded-xl bg-[#2d7a4d] hover:bg-[#24633e] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            {t('review.saveToDisk')}
          </button>
        </div>
      </div>

      {/* Master-Detail Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Flag Grid */}
        <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-2.5 max-h-[72vh] overflow-y-auto pr-1">
          {filtered.map((f) => {
            const active = selectedFlag?.code === f.code;
            const name = getCountryName(f.code);
            return (
              <button
                key={f.code}
                type="button"
                onClick={() => setSelectedCode(f.code)}
                className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex items-center gap-3 ${
                  active
                    ? 'bg-[#fffdf9] border-2 border-[#22201d] shadow-sm'
                    : 'bg-[#fffdf9] border-[#dfd5c2] hover:border-[#b8ac96]'
                }`}
              >
                <img
                  src={f.image}
                  alt={name}
                  className="w-12 h-9 object-cover rounded-sm border border-[#dfd5c2] shrink-0 bg-[#f6f1e7]"
                />
                <div className="min-w-0">
                  <div className="font-bold text-xs text-[#22201d] truncate">{name}</div>
                  <div className="text-[11px] text-[#8a8073] truncate">
                    {f.layouts.map((l) => getLayoutLabel(l)).join(', ')} •{' '}
                    {t('review.symbolCountInline', { count: f.symbolCount })}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Editor Inspector */}
        {selectedFlag && (
          <div className="lg:col-span-5 bg-[#fffdf9] border border-[#dfd5c2] rounded-2xl p-5 space-y-4 sticky top-20">
            <div className="flex items-center justify-between gap-4 border-b border-[#ece4d4] pb-4">
              <div className="flex items-center gap-3.5">
                <img
                  src={selectedFlag.image}
                  alt={getCountryName(selectedFlag.code)}
                  className="w-20 h-15 object-cover rounded-lg border border-[#dfd5c2] shadow-2xs"
                />
                <div>
                  <h2 className="font-display text-lg font-bold text-[#22201d]">
                    {getCountryName(selectedFlag.code)}{' '}
                    <span className="text-xs font-sans font-bold uppercase text-[#8a8073]">
                      ({selectedFlag.code})
                    </span>
                  </h2>
                  <div className="text-xs text-[#6b6359]">
                    {getSubregionLabel(selectedFlag.subregion)} •{' '}
                    {getContinentLabel(selectedFlag.continent)}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={async () => {
                  await startNewGame(selectedFlag.code);
                  navigate('/');
                }}
                className="px-3 py-2 rounded-xl bg-[#22201d] text-[#fffdf9] text-xs font-bold flex items-center gap-1.5 cursor-pointer shrink-0"
                title={t('review.makeTargetTitle')}
              >
                <Play className="w-3.5 h-3.5" />
                {t('review.makeTarget')}
              </button>
            </div>

            {/* Colors Toggle */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#6b6359] mb-2">
                {t('review.colorsSection', { count: selectedFlag.colors.length })}
              </label>
              <div className="flex flex-wrap gap-1.5">
                {ALL_COLORS.map((c: FlagColor) => {
                  const has = selectedFlag.colors.includes(c);
                  return (
                    <button
                      key={c}
                      type="button"
                      onClick={() =>
                        updateFlag(selectedFlag.code, (prev) => ({
                          ...prev,
                          colors: has
                            ? prev.colors.filter((x) => x !== c)
                            : [...prev.colors, c],
                        }))
                      }
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs cursor-pointer ${
                        has
                          ? 'bg-[#22201d] text-white border-[#22201d] font-bold'
                          : 'bg-[#f6f1e7] text-[#595248] border-[#dfd5c2]'
                      }`}
                    >
                      <span
                        style={{ backgroundColor: COLOR_META[c].hex }}
                        className="w-3 h-3 rounded-full border border-black/25"
                      />
                      {getColorLabel(c)}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Layouts Multi-Select Toggle */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#6b6359] mb-2">
                {t('review.layoutsSection', { count: selectedFlag.layouts.length })}
              </label>
              <div className="flex flex-wrap gap-1.5">
                {ALL_LAYOUTS.map((l: Layout) => {
                  const has = selectedFlag.layouts.includes(l);
                  return (
                    <button
                      key={l}
                      type="button"
                      onClick={() =>
                        updateFlag(selectedFlag.code, (prev) => {
                          if (has && prev.layouts.length <= 1) return prev;
                          return {
                            ...prev,
                            layouts: has
                              ? prev.layouts.filter((x) => x !== l)
                              : [...prev.layouts, l],
                          };
                        })
                      }
                      className={`px-2.5 py-1 rounded-lg border text-xs cursor-pointer ${
                        has
                          ? 'bg-[#22201d] text-white border-[#22201d] font-bold'
                          : 'bg-[#f6f1e7] text-[#595248] border-[#dfd5c2]'
                      }`}
                    >
                      {getLayoutLabel(l)}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Symbols Toggle */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#6b6359] mb-2">
                {t('review.symbolsSection')}
              </label>
              <div className="flex flex-wrap gap-1.5">
                {ALL_SYMBOLS.map((s: FlagSymbol) => {
                  const has = selectedFlag.symbols.includes(s);
                  return (
                    <button
                      key={s}
                      type="button"
                      onClick={() =>
                        updateFlag(selectedFlag.code, (prev) => {
                          const nextSyms = has
                            ? prev.symbols.filter((x) => x !== s)
                            : [...prev.symbols, s];
                          return {
                            ...prev,
                            symbols: nextSyms,
                            symbolCount:
                              nextSyms.length === 0 ? 0 : Math.max(prev.symbolCount, nextSyms.length),
                          };
                        })
                      }
                      className={`px-2.5 py-1 rounded-lg border text-xs cursor-pointer ${
                        has
                          ? 'bg-[#22201d] text-white border-[#22201d] font-bold'
                          : 'bg-[#f6f1e7] text-[#595248] border-[#dfd5c2]'
                      }`}
                    >
                      {getSymbolLabel(s)}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Symbol Count + Reviewed */}
            <div className="flex items-center justify-between gap-4 pt-1">
              <div className="w-40">
                <label className="block text-xs font-bold uppercase tracking-wider text-[#6b6359] mb-1">
                  {t('review.symbolCountLabel')}
                </label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={selectedFlag.symbolCount}
                  onChange={(e) =>
                    updateFlag(selectedFlag.code, (prev) => ({
                      ...prev,
                      symbolCount: Math.max(0, Number(e.target.value) || 0),
                    }))
                  }
                  className="w-full px-3 py-1.5 rounded-xl bg-[#f6f1e7] border border-[#dfd5c2] text-sm font-bold"
                />
              </div>

              <button
                type="button"
                onClick={() =>
                  updateFlag(selectedFlag.code, (prev) => ({
                    ...prev,
                    reviewed: !prev.reviewed,
                  }))
                }
                className={`px-3.5 py-2 rounded-xl border text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
                  selectedFlag.reviewed
                    ? 'bg-[#e3f3e9] border-[#2d7a4d] text-[#1c5232]'
                    : 'bg-[#f6f1e7] border-[#dfd5c2] text-[#595248]'
                }`}
              >
                <Check className="w-4 h-4" />
                {selectedFlag.reviewed ? t('review.reviewed') : t('review.markReviewed')}
              </button>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
