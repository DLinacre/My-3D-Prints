"use client";

import { createContext, useCallback, useContext, useEffect, type ReactNode } from "react";
import { createLocalStorageStore } from "@/lib/localStore";

export type ThemeMode = "graphite" | "light";
export type TextSize = "normal" | "large" | "xlarge";

export interface Preferences {
  theme: ThemeMode;
  textSize: TextSize;
  speechRate: number;
  voiceURI: string | null;
  reduceMotion: boolean;
}

const DEFAULT_PREFS: Preferences = {
  theme: "graphite",
  textSize: "normal",
  speechRate: 0.95,
  voiceURI: null,
  reduceMotion: false,
};

const PREFS_KEY = "my3dprints:prefs:v1";

const prefsStore = createLocalStorageStore<Preferences>(PREFS_KEY, DEFAULT_PREFS, (raw) => {
  const parsed = (raw ?? {}) as Partial<Preferences>;
  return {
    theme: parsed.theme === "light" ? "light" : "graphite",
    textSize: parsed.textSize === "large" || parsed.textSize === "xlarge" ? parsed.textSize : "normal",
    speechRate: typeof parsed.speechRate === "number" ? Math.min(1.6, Math.max(0.5, parsed.speechRate)) : 0.95,
    voiceURI: typeof parsed.voiceURI === "string" ? parsed.voiceURI : null,
    reduceMotion: Boolean(parsed.reduceMotion),
  };
});

interface PreferencesContextValue {
  preferences: Preferences;
  hydrated: boolean;
  updatePreferences: (patch: Partial<Preferences>) => void;
  resetPreferences: () => void;
}

const PreferencesContext = createContext<PreferencesContextValue | null>(null);

function applyToDocument(prefs: Preferences) {
  const root = document.documentElement;
  root.setAttribute("data-theme", prefs.theme);
  root.setAttribute("data-text-size", prefs.textSize);
  root.setAttribute("data-reduce-motion", String(prefs.reduceMotion));
  root.style.colorScheme = prefs.theme === "light" ? "light" : "dark";
}

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const { value: preferences, hydrated } = prefsStore.useStore();

  useEffect(() => {
    applyToDocument(preferences);
  }, [preferences]);

  const updatePreferences = useCallback((patch: Partial<Preferences>) => {
    prefsStore.update((prev) => ({ ...prev, ...patch }));
  }, []);

  const resetPreferences = useCallback(() => {
    prefsStore.reset();
  }, []);

  return (
    <PreferencesContext.Provider value={{ preferences, hydrated, updatePreferences, resetPreferences }}>
      {children}
    </PreferencesContext.Provider>
  );
}

export function usePreferences(): PreferencesContextValue {
  const ctx = useContext(PreferencesContext);
  if (!ctx) throw new Error("usePreferences must be used inside PreferencesProvider");
  return ctx;
}
