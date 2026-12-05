"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  DEFAULT_LOCALE,
  LOCALE_PARAM,
  LOCALE_STORAGE_KEY,
  isLocale,
  localeDir,
  resolveLocale,
  translate,
  withLocaleParam,
  type Locale,
  type StringKey,
} from "./i18n";

export type LocaleContextValue = {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  toggleLocale: () => void;
  t: (key: StringKey, vars?: Record<string, string | number>) => string;
};

const LocaleContext = createContext<LocaleContextValue | null>(null);

function readParam(): string | null {
  if (typeof window === "undefined") return null;
  return new URLSearchParams(window.location.search).get(LOCALE_PARAM);
}

function readStored(): string | null {
  try {
    return window.localStorage.getItem(LOCALE_STORAGE_KEY);
  } catch {
    return null;
  }
}

/** Mirror the locale in the URL so share links (?person=…) keep the language.
 *  Hebrew is the default, so it leaves no ?lang= in the URL. */
function syncUrl(locale: Locale): void {
  if (typeof window === "undefined") return;
  const url = new URL(window.location.href);
  withLocaleParam(url.searchParams, locale);
  window.history.replaceState(null, "", url.toString());
}

export function LocaleProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(DEFAULT_LOCALE);
  const didSyncRef = useRef(false);

  // Resolve once on mount: ?lang= wins over the stored preference.
  // Runs in an effect so the server render stays Hebrew and hydration matches.
  useEffect(() => {
    const resolved = resolveLocale(readParam(), readStored());
    if (resolved !== DEFAULT_LOCALE) setLocaleState(resolved);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = localeDir(locale);
    try {
      window.localStorage.setItem(LOCALE_STORAGE_KEY, locale);
    } catch {
      // Private mode: the toggle still works for this visit.
    }
    // First run happens before the mount-resolution effect's setState lands,
    // so syncing the default locale here would strip a ?lang=en that was
    // just opened. The run after resolution syncs the real locale.
    if (!didSyncRef.current) {
      didSyncRef.current = true;
      return;
    }
    syncUrl(locale);
  }, [locale]);

  const setLocale = useCallback((next: Locale) => {
    if (isLocale(next)) setLocaleState(next);
  }, []);

  const toggleLocale = useCallback(() => {
    setLocaleState(current => (current === "he" ? "en" : "he"));
  }, []);

  const t = useCallback(
    (key: StringKey, vars?: Record<string, string | number>) => translate(locale, key, vars),
    [locale],
  );

  const value = useMemo<LocaleContextValue>(
    () => ({ locale, setLocale, toggleLocale, t }),
    [locale, setLocale, toggleLocale, t],
  );

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

export function useLocale(): LocaleContextValue {
  const value = useContext(LocaleContext);
  if (!value) throw new Error("useLocale must be used inside <LocaleProvider>");
  return value;
}
