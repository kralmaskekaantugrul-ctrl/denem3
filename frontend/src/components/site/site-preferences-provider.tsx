"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import type { ContentLanguage, SiteLanguage, SiteTheme } from "@/types/site";

type SitePreferencesContextValue = {
  language: SiteLanguage;
  contentLanguage: ContentLanguage;
  theme: SiteTheme;
  setLanguage: (language: SiteLanguage) => void;
  setTheme: (theme: SiteTheme) => void;
  hydrated: boolean;
};

const LANGUAGE_STORAGE_KEY = "bornshop-language";
const THEME_STORAGE_KEY = "bornshop-theme";

const SitePreferencesContext = createContext<SitePreferencesContextValue | null>(
  null,
);

function isLanguage(value: string | null): value is SiteLanguage {
  return value === "tr" || value === "en" || value === "el" || value === "es";
}

function isTheme(value: string | null): value is SiteTheme {
  return value === "summer" || value === "winter";
}

function toContentLanguage(language: SiteLanguage): ContentLanguage {
  return language === "es" ? "en" : language;
}

export function SitePreferencesProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [language, setLanguage] = useState<SiteLanguage>("tr");
  const [theme, setTheme] = useState<SiteTheme>("summer");
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      const storedLanguage = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
      const storedTheme = window.localStorage.getItem(THEME_STORAGE_KEY);

      if (isLanguage(storedLanguage)) {
        setLanguage(storedLanguage);
      }

      if (isTheme(storedTheme)) {
        setTheme(storedTheme);
      }

      setHydrated(true);
    });

    return () => window.cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    if (!hydrated) {
      return;
    }

    window.localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    document.documentElement.lang = language;
    document.documentElement.dataset.theme = theme;
    document.documentElement.classList.toggle("dark", theme === "winter");
  }, [hydrated, language, theme]);

  return (
    <SitePreferencesContext.Provider
      value={{
        language,
        contentLanguage: toContentLanguage(language),
        theme,
        setLanguage,
        setTheme,
        hydrated,
      }}
    >
      {children}
    </SitePreferencesContext.Provider>
  );
}

export function useSitePreferences() {
  const context = useContext(SitePreferencesContext);

  if (!context) {
    throw new Error(
      "useSitePreferences must be used within SitePreferencesProvider",
    );
  }

  return context;
}
