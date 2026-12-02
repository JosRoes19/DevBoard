import { create } from 'zustand';
import { en } from '@/i18n/en';
import { es } from '@/i18n/es';
import type { Locale, TranslationDictionary } from '@/i18n/types';

const LOCALE_STORAGE_KEY = 'devboard_locale';

const DICTIONARIES: Record<Locale, TranslationDictionary> = {
  es,
  en,
};

function readInitialLocale(): Locale {
  try {
    const stored = localStorage.getItem(LOCALE_STORAGE_KEY);
    if (stored === 'en' || stored === 'es') {
      return stored;
    }
  } catch {
    // Ignore storage errors in non-browser environments
  }
  return 'es';
}

function applyDocumentLocale(locale: Locale): void {
  if (typeof document !== 'undefined') {
    document.documentElement.lang = locale;
  }
  try {
    localStorage.setItem(LOCALE_STORAGE_KEY, locale);
  } catch {
    // Ignore storage errors
  }
}

interface LocaleState {
  locale: Locale;
  t: TranslationDictionary;
  setLocale: (locale: Locale) => void;
  toggleLocale: () => void;
}

const initialLocale = readInitialLocale();
if (typeof document !== 'undefined') {
  document.documentElement.lang = initialLocale;
}

export const useLocaleStore = create<LocaleState>((set, get) => ({
  locale: initialLocale,
  t: DICTIONARIES[initialLocale],

  setLocale: (locale) => {
    applyDocumentLocale(locale);
    set({ locale, t: DICTIONARIES[locale] });
  },

  toggleLocale: () => {
    const nextLocale: Locale = get().locale === 'es' ? 'en' : 'es';
    applyDocumentLocale(nextLocale);
    set({ locale: nextLocale, t: DICTIONARIES[nextLocale] });
  },
}));
