'use client';

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Locale, Translations, translations, getDirection } from '@/lib/i18n';

interface LanguageContextValue {
  locale: Locale;
  dir: 'ltr' | 'rtl';
  t: Translations;
  setLocale: (newLocale: Locale) => void;
  toggleLocale: () => void;
}

const LanguageContext = createContext<LanguageContextValue | undefined>(undefined);

export function LanguageProvider({
  initialLocale = 'fr',
  children,
}: {
  initialLocale?: Locale;
  children: React.ReactNode;
}) {
  const [locale, setLocaleState] = useState<Locale>(initialLocale);
  const router = useRouter();

  const applyDocumentAttributes = useCallback((loc: Locale) => {
    const dir = getDirection(loc);
    document.documentElement.lang = loc;
    document.documentElement.dir = dir;
  }, []);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('massajid_locale');
      if (saved === 'fr' || saved === 'ar') {
        if (saved !== locale) {
          setLocaleState(saved);
          document.cookie = `massajid_locale=${saved}; path=/; max-age=31536000; SameSite=Lax`;
          applyDocumentAttributes(saved);
          return;
        }
      }
    } catch {
      // Ignore storage errors
    }
    applyDocumentAttributes(locale);
  }, [applyDocumentAttributes, locale]);

  const setLocale = useCallback(
    (newLocale: Locale) => {
      setLocaleState(newLocale);
      try {
        localStorage.setItem('massajid_locale', newLocale);
      } catch {
        // Ignore storage errors
      }
      document.cookie = `massajid_locale=${newLocale}; path=/; max-age=31536000; SameSite=Lax`;
      applyDocumentAttributes(newLocale);
      router.refresh();
    },
    [applyDocumentAttributes, router]
  );

  const toggleLocale = useCallback(() => {
    setLocale(locale === 'fr' ? 'ar' : 'fr');
  }, [locale, setLocale]);

  const value: LanguageContextValue = {
    locale,
    dir: getDirection(locale),
    t: translations[locale],
    setLocale,
    toggleLocale,
  };

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return ctx;
}
