import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  type LanguageOption,
  type Locale,
  SUPPORTED_LANGUAGES,
  TRANSLATIONS,
  type TranslationKey,
} from '../i18n/translations';

const STORAGE_KEY = 'tasklume-lang';
const SUPPORTED_SET = new Set<Locale>(SUPPORTED_LANGUAGES.map((l) => l.code));

interface I18nContextValue {
  locale: Locale;
  setLocale: (next: Locale) => void;
  t: (key: TranslationKey, vars?: Record<string, string | number>) => string;
  languages: LanguageOption[];
}

const I18nContext = createContext<I18nContextValue | null>(null);

function detectInitialLocale(): Locale {
  if (typeof window === 'undefined') return 'en';
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY) as Locale | null;
    if (saved && SUPPORTED_SET.has(saved)) {
      return saved;
    }
    const browserLang = (window.navigator.language || 'en').slice(0, 2).toLowerCase() as Locale;
    if (SUPPORTED_SET.has(browserLang)) {
      return browserLang;
    }
  } catch {
    // Ignore storage access errors
  }
  return 'en';
}

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(() => detectInitialLocale());

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = locale;
    }
    try {
      window.localStorage.setItem(STORAGE_KEY, locale);
    } catch {
      // Ignore storage errors
    }
  }, [locale]);

  const setLocale = useCallback((next: Locale) => {
    if (SUPPORTED_SET.has(next)) {
      setLocaleState(next);
    }
  }, []);

  const t = useCallback(
    (key: TranslationKey, vars?: Record<string, string | number>): string => {
      const table = TRANSLATIONS[locale] as Record<string, string>;
      const fallbackTable = TRANSLATIONS.en as Record<string, string>;
      let value = table[key] ?? fallbackTable[key] ?? key;

      if (vars) {
        for (const [varKey, varVal] of Object.entries(vars)) {
          value = value.replace(new RegExp(`\\{\\{${varKey}\\}\\}`, 'g'), String(varVal));
        }
      }

      return value;
    },
    [locale],
  );

  return (
    <I18nContext.Provider value={{ locale, setLocale, t, languages: SUPPORTED_LANGUAGES }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext);
  if (!ctx) {
    throw new Error('useI18n must be used inside I18nProvider');
  }
  return ctx;
}
