"use client";

import { useEffect } from "react";
import { useLocalStorage } from "@/lib/hooks/use-local-storage";

/**
 * Applies user UI preferences (reduce-motion, compact-mode) to the <html>
 * element as data attributes, which globals.css hooks into.
 */
export function PreferenceApplier() {
  const [reduceMotion] = useLocalStorage("nebula-reduce-motion", false);
  const [compactMode] = useLocalStorage("nebula-compact-mode", false);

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
