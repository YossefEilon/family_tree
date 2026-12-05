"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import {
  DEFAULT_LOCALE,
  isRtlLocale,
  LOCALE_PARAM,
  LOCALE_STORAGE_KEY,
  localeDir,
  parseLocale,
  translations,
  type Locale,
  type Translations,
} from "@/lib/i18n";

type LanguageContextValue = {
  locale: Locale;
  dir: "rtl" | "ltr";
  isRtl: boolean;
  setLocale: (next: Locale) => void;
  toggleLocale: () => void;
  t: Translations;
};

const LanguageContext = createContext<LanguageContextValue>({
  locale: DEFAULT_LOCALE,
  dir: localeDir(DEFAULT_LOCALE),
  isRtl: isRtlLocale(DEFAULT_LOCALE),
  setLocale: () => {},
  toggleLocale: () => {},
  t: translations[DEFAULT_LOCALE],
});

function readInitialClientLocale(): Locale {
  if (typeof window === "undefined") return DEFAULT_LOCALE;
  try {
    const params = new URLSearchParams(window.location.search);
    const fromUrl = parseLocale(params.get(LOCALE_PARAM));
    if (fromUrl) return fromUrl;
    const fromStorage = parseLocale(window.localStorage.getItem(LOCALE_STORAGE_KEY));
    if (fromStorage) return fromStorage;
  } catch {
    // Ignore storage/URL read issues
  }
  return DEFAULT_LOCALE;
}

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(DEFAULT_LOCALE);

  useEffect(() => {
    const detected = readInitialClientLocale();
    if (detected !== DEFAULT_LOCALE) {
      setLocaleState(detected);
    }
  }, []);

  useEffect(() => {
    const dir = localeDir(locale);
    document.documentElement.lang = locale;
    document.documentElement.dir = dir;
    try {
      window.localStorage.setItem(LOCALE_STORAGE_KEY, locale);
    } catch {
      // storage unavailable
    }
  }, [locale]);

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next);
  }, []);

  const toggleLocale = useCallback(() => {
    setLocaleState(current => (current === "he" ? "en" : "he"));
  }, []);

  const value = useMemo<LanguageContextValue>(() => ({
    locale,
    dir: localeDir(locale),
    isRtl: isRtlLocale(locale),
    setLocale,
    toggleLocale,
    t: translations[locale],
  }), [locale, setLocale, toggleLocale]);

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage(): LanguageContextValue {
  return useContext(LanguageContext);
}
