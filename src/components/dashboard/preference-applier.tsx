"use client";

import { useEffect } from "react";
import { useLocalStorage } from "@/lib/hooks/use-local-storage";

/**
 * Applies user UI preferences (reduce-motion, compact-mode) to the <html>
 * element as data attributes, which globals.css hooks into.
 *
 * On mount, fetches server-side preferences and merges with localStorage
 * (server takes precedence for cross-device sync).
 */
export function PreferenceApplier() {
  const [reduceMotion, setReduceMotion] = useLocalStorage("nebula-reduce-motion", false);
  const [compactMode, setCompactMode] = useLocalStorage("nebula-compact-mode", false);

  // Fetch server-side preferences on mount
  useEffect(() => {
    fetch("/api/preferences")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.preferences) {
          if (typeof data.preferences.reduceMotion === "boolean") {
            setReduceMotion(data.preferences.reduceMotion);
          }
          if (typeof data.preferences.compactMode === "boolean") {
            setCompactMode(data.preferences.compactMode);
          }
        }
      })
      .catch(() => {
        // ignore — localStorage is the fallback
      });
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (reduceMotion) {
      root.setAttribute("data-reduce-motion", "true");
    } else {
      root.removeAttribute("data-reduce-motion");
    }
  }, [reduceMotion]);

  useEffect(() => {
    const root = document.documentElement;
    if (compactMode) {
      root.setAttribute("data-compact-mode", "true");
    } else {
      root.removeAttribute("data-compact-mode");
    }
  }, [compactMode]);

  return null;
}
