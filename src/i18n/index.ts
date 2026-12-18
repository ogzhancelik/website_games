import { create } from 'zustand';
import type { Continent, FlagColor, FlagSymbol, Layout } from '../core/types';
import en from './locales/en.json';
import es from './locales/es.json';
import tr from './locales/tr.json';

export type Locale = 'tr' | 'en' | 'es';
export type Translations = typeof tr;

export const SUPPORTED_LOCALES: Locale[] = ['tr', 'en', 'es'];

export const LOCALES: Record<Locale, Translations> = {
  tr,
  en,
  es,
};

const STORAGE_KEY = 'flagsle.locale';

function isLocale(value: string | null | undefined): value is Locale {
  return value === 'tr' || value === 'en' || value === 'es';
}

function detectInitialLocale(): Locale {
  if (typeof window === 'undefined') return 'en';
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (isLocale(stored)) return stored;
  } catch {
    // ignore storage access errors
  }
  const browserLanguages = window.navigator.languages?.length
    ? window.navigator.languages
    : [window.navigator.language];
  for (const lang of browserLanguages) {
    const code = lang?.slice(0, 2).toLowerCase();
    if (isLocale(code)) return code;
  }
  return 'en';
}

function applyDocumentLocale(locale: Locale) {
  if (typeof document === 'undefined') return;
  const meta = LOCALES[locale].meta;
  document.documentElement.lang = meta.htmlLang;
  document.title = meta.pageTitle;
  const descEl = document.querySelector('meta[name="description"]');
  if (descEl) {
    descEl.setAttribute('content', meta.description);
  }
}

type Primitive = string | number | boolean;

type NestedKeyOf<T> = T extends Record<string, unknown>
  ? {
      [K in keyof T & string]: T[K] extends Record<string, unknown>
        ? `${K}.${NestedKeyOf<T[K]>}`
        : K;
    }[keyof T & string]
  : never;

export type TranslationKey = NestedKeyOf<Translations>;

function lookupKey(obj: unknown, key: string): string {
  const parts = key.split('.');
  let current: unknown = obj;
  for (const part of parts) {
    if (current && typeof current === 'object' && part in current) {
      current = (current as Record<string, unknown>)[part];
    } else {
      return key;
    }
  }
  return typeof current === 'string' ? current : key;
}

export function translate(
  locale: Locale,
  key: TranslationKey,
  params?: Record<string, Primitive>,
): string {
  const template = lookupKey(LOCALES[locale], key);
  if (!params) return template;
  return template.replace(/\{\{(\w+)\}\}/g, (_, token: string) =>
    token in params ? String(params[token]) : `{{${token}}}`,
  );
}

export function getMessages(locale: Locale = 'tr'): Translations {
  return LOCALES[locale];
}

export function getCountryName(code: string, locale: Locale = 'tr'): string {
  const normalized = code.toLowerCase();
  const countries = LOCALES[locale].countries as Record<string, string>;
  return countries[normalized] ?? normalized.toUpperCase();
}

export function getColorLabel(color: FlagColor, locale: Locale = 'tr'): string {
  return LOCALES[locale].colors[color];
}

export function getLayoutLabel(layout: Layout, locale: Locale = 'tr'): string {
  return LOCALES[locale].layouts[layout];
}

export function getSymbolLabel(symbol: FlagSymbol, locale: Locale = 'tr'): string {
  return LOCALES[locale].symbols[symbol];
}

export function getContinentLabel(continent: Continent, locale: Locale = 'tr'): string {
  return LOCALES[locale].continents[continent];
}

export function getSubregionLabel(subregion: string, locale: Locale = 'tr'): string {
  const map = LOCALES[locale].subregions as Record<string, string>;
  return map[subregion] ?? subregion;
}

export function formatLayoutsForLocale(layouts: Layout[], locale: Locale = 'tr'): string {
  return layouts.map((l) => getLayoutLabel(l, locale)).join(', ');
}

interface I18nState {
  locale: Locale;
  setLocale: (locale: Locale) => void;
}

const initialLocale = detectInitialLocale();
applyDocumentLocale(initialLocale);

export const useI18nStore = create<I18nState>((set) => ({
  locale: initialLocale,
  setLocale(locale: Locale) {
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(STORAGE_KEY, locale);
      } catch {
        // ignore storage access errors
      }
    }
    applyDocumentLocale(locale);
    set({ locale });
  },
}));

export function useI18n() {
  const locale = useI18nStore((s) => s.locale);
  const setLocale = useI18nStore((s) => s.setLocale);
  const messages = LOCALES[locale];

  const t = (key: TranslationKey, params?: Record<string, Primitive>) =>
    translate(locale, key, params);

  return {
    locale,
    setLocale,
    messages,
    t,
    getCountryName: (code: string) => getCountryName(code, locale),
    getColorLabel: (color: FlagColor) => getColorLabel(color, locale),
    getLayoutLabel: (layout: Layout) => getLayoutLabel(layout, locale),
    getSymbolLabel: (symbol: FlagSymbol) => getSymbolLabel(symbol, locale),
    getContinentLabel: (continent: Continent) => getContinentLabel(continent, locale),
    getSubregionLabel: (subregion: string) => getSubregionLabel(subregion, locale),
    formatLayouts: (layouts: Layout[]) => formatLayoutsForLocale(layouts, locale),
  };
}
