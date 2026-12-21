import { useCallback, useEffect, useState } from "react";

const STORAGE_KEY = "sonora-theme";

function getInitialTheme() {
  if (typeof window === "undefined") return "dark";
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === "light" || saved === "dark") return saved;
  } catch {
    // Ignore storage access errors in restricted frames
  }
  return "dark";
}

function applyThemeToDom(theme) {
  const root = document.documentElement;
  if (theme === "dark") {
    root.classList.add("dark");
  } else {
    root.classList.remove("dark");
  }
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) {
    meta.setAttribute("content", theme === "dark" ? "#0b0908" : "#f1e9db");
  }
}

export function useTheme() {
  const [theme, setTheme] = useState(getInitialTheme);

  useEffect(() => {
    applyThemeToDom(theme);
    try {
      window.localStorage.setItem(STORAGE_KEY, theme);
    } catch {
      // Ignore storage access errors
    }
  }, [theme]);

  const toggleTheme = useCallback(() => {
    const nextTheme = theme === "dark" ? "light" : "dark";
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (
      !prefersReduced &&
      typeof document.startViewTransition === "function"
    ) {
      document.startViewTransition(() => {
        applyThemeToDom(nextTheme);
        setTheme(nextTheme);
      });
      return;
    }

    setTheme(nextTheme);
  }, [theme]);

  return { theme, isDark: theme === "dark", toggleTheme };
}
