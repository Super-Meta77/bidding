"use client";

import { useCallback, useLayoutEffect } from "react";

export type Theme = "light" | "dark";

const STORAGE_KEY = "theme";

function currentTheme(): Theme {
  return document.documentElement.getAttribute("data-theme") === "dark"
    ? "dark"
    : "light";
}

/**
 * The DOM attribute set by the inline script in `app/layout.tsx` is the source
 * of truth, so nothing here renders theme-dependent markup and there is no
 * hydration mismatch. Components branch on the `dark:` Tailwind variant.
 */
export function useTheme() {
  useLayoutEffect(() => {
    // React's dev-only StrictMode remount resets <html> to the attributes it
    // manages from JSX, clearing the one the inline script set. No-op in prod.
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored === "light" || stored === "dark") {
        document.documentElement.setAttribute("data-theme", stored);
      }
    } catch {
      // localStorage unavailable (private mode, blocked cookies) — keep default.
    }
  }, []);

  const toggle = useCallback(() => {
    const next: Theme = currentTheme() === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Not persisting is acceptable; the toggle still works for this session.
    }
  }, []);

  return { toggle };
}
