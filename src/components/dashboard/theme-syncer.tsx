"use client";

import { useEffect } from "react";
import { useTheme } from "next-themes";

/**
 * Syncs the theme (dark/light) from server preferences on mount.
 * next-themes handles localStorage; this overrides with the server value
 * for cross-device sync.
 */
export function ThemeSyncer() {
  const { setTheme, theme } = useTheme();

  useEffect(() => {
    fetch("/api/preferences")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.preferences?.theme && data.preferences.theme !== theme) {
          setTheme(data.preferences.theme);
        }
      })
      .catch(() => {
        // ignore — next-themes localStorage is the fallback
      });
  }, []);

  return null;
}
