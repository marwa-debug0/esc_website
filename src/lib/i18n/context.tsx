"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { Locale } from "@/lib/types";
import { UI_COPY } from "./dictionary";

interface LanguageContextValue {
  locale: Locale;
  setLocale: (loc: Locale) => void;
  toggleLocale: () => void;
  t: (typeof UI_COPY)[Locale];
  pick: (fr: string, en: string) => string;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

const LOCALE_KEY = "esc_locale_v1";

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>("en");

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(LOCALE_KEY);
      if (saved === "fr" || saved === "en") {
        setLocaleState(saved);
        document.documentElement.lang = saved;
      } else {
        document.documentElement.lang = "en";
      }
    } catch {
      // Ignore storage failures
    }
  }, []);

  const setLocale = (loc: Locale) => {
    setLocaleState(loc);
    document.documentElement.lang = loc;
    try {
      window.localStorage.setItem(LOCALE_KEY, loc);
    } catch {
      // Ignore storage failures
    }
  };

  const toggleLocale = () => setLocale(locale === "fr" ? "en" : "fr");
  const t = UI_COPY[locale];
  const pick = (fr: string, en: string) => (locale === "fr" ? fr : en);

  return (
    <LanguageContext.Provider value={{ locale, setLocale, toggleLocale, t, pick }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    return {
      locale: "en",
      setLocale: () => {},
      toggleLocale: () => {},
      t: UI_COPY.en,
      pick: (_fr, en) => en,
    };
  }
  return ctx;
}
