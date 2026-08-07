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
import { useAuth } from "@/context/AuthContext";

export type ThemePreference = "light" | "dark" | "system";
export type ResolvedTheme = "light" | "dark";

const STORAGE_KEY = "aksantiship-theme";

interface ThemeContextValue {
  preference: ThemePreference;
  resolved: ResolvedTheme;
  /** Mode sombre réservé aux comptes connectés. */
  darkAllowed: boolean;
  setPreference: (value: ThemePreference) => void;
  toggle: () => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

function getSystemTheme(): ResolvedTheme {
  if (typeof window === "undefined") return "light";
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function resolveTheme(preference: ThemePreference): ResolvedTheme {
  return preference === "system" ? getSystemTheme() : preference;
}

function applyTheme(resolved: ResolvedTheme) {
  const root = document.documentElement;
  root.classList.toggle("dark", resolved === "dark");
  root.style.colorScheme = resolved;
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const { user, isLoading: authLoading } = useAuth();
  const darkAllowed = Boolean(user);
  const [preference, setPreferenceState] = useState<ThemePreference>("system");
  const [resolved, setResolved] = useState<ResolvedTheme>("light");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let initial: ThemePreference = "system";
    try {
      const stored = localStorage.getItem(STORAGE_KEY) as ThemePreference | null;
      if (stored === "light" || stored === "dark" || stored === "system") {
        initial = stored;
      }
    } catch {
      /* ignore */
    }
    setPreferenceState(initial);
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready || authLoading) return;
    const next = darkAllowed ? resolveTheme(preference) : "light";
    setResolved(next);
    applyTheme(next);
  }, [ready, preference, darkAllowed, authLoading]);

  useEffect(() => {
    if (!ready || authLoading || !darkAllowed || preference !== "system") return;
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => {
      const next = getSystemTheme();
      setResolved(next);
      applyTheme(next);
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [preference, ready, darkAllowed, authLoading]);

  const setPreference = useCallback(
    (value: ThemePreference) => {
      setPreferenceState(value);
      try {
        localStorage.setItem(STORAGE_KEY, value);
      } catch {
        /* ignore */
      }
      const next = darkAllowed ? resolveTheme(value) : "light";
      setResolved(next);
      applyTheme(next);
    },
    [darkAllowed],
  );

  const toggle = useCallback(() => {
    if (!darkAllowed) return;
    setPreference(resolved === "dark" ? "light" : "dark");
  }, [darkAllowed, resolved, setPreference]);

  const value = useMemo(
    () => ({ preference, resolved, darkAllowed, setPreference, toggle }),
    [preference, resolved, darkAllowed, setPreference, toggle],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used within ThemeProvider");
  return ctx;
}
