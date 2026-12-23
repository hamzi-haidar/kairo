"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { ar } from "./ar";
import { en, type Dictionary } from "./en";

export type Locale = "en" | "ar";
export type Direction = "ltr" | "rtl";

export const LOCALES: { id: Locale; label: string }[] = [
  { id: "en", label: "English" },
  { id: "ar", label: "العربية" },
];

const DICTIONARIES: Record<Locale, Dictionary> = { en, ar };
const STORAGE_KEY = "kairo-locale";

type I18n = {
  locale: Locale;
  dir: Direction;
  t: Dictionary;
  setLocale: (locale: Locale) => void;
  /** Locale-aware number, e.g. 2.4 → "2.4" or "٢٫٤". */
  num: (value: number, decimals?: number) => string;
};

const I18nContext = createContext<I18n | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  // Server and first client render are always English; a saved choice is applied after mount.
  const [locale, setLocaleState] = useState<Locale>("en");

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reading a browser-only preference after hydration
    if (saved === "ar" || saved === "en") setLocaleState(saved);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.lang = locale;
    root.dir = locale === "ar" ? "rtl" : "ltr";
  }, [locale]);

  const setLocale = useCallback((next: Locale) => {
    localStorage.setItem(STORAGE_KEY, next);
    setLocaleState(next);
  }, []);

  const value = useMemo<I18n>(() => {
    const formatters = new Map<number, Intl.NumberFormat>();
    return {
      locale,
      dir: locale === "ar" ? "rtl" : "ltr",
      t: DICTIONARIES[locale],
      setLocale,
      num: (n, decimals = 0) => {
        let f = formatters.get(decimals);
        if (!f) {
          f = new Intl.NumberFormat(locale === "ar" ? "ar-EG" : "en-US", {
            minimumFractionDigits: decimals,
            maximumFractionDigits: decimals,
            useGrouping: false,
          });
          formatters.set(decimals, f);
        }
        return f.format(n);
      },
    };
  }, [locale, setLocale]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18n {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used inside <I18nProvider>");
  return ctx;
}

export type { Accented, Dictionary } from "./en";
