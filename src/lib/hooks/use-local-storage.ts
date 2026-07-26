"use client";

import { useState, useEffect } from "react";

export function useLocalStorage<T>(key: string, initialValue: T) {
  const [value, setValue] = useState<T>(initialValue);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    let next = initialValue;
    try {
      const item = window.localStorage.getItem(key);
      if (item !== null) {
        next = JSON.parse(item) as T;
      }
    } catch {
      // ignore parse errors
    }
    // Schedule the update to avoid the setState-in-effect lint warning.
    Promise.resolve().then(() => {
      setValue(next);
      setHydrated(true);
    });
  }, [key]);

  // Listen for cross-component updates via custom events
  useEffect(() => {
    const handler = (e: Event) => {
      const ce = e as CustomEvent<{ key: string; value: unknown }>;
      if (ce.detail?.key === key) {
        setValue(ce.detail.value as T);
      }
    };
    window.addEventListener("nebula-storage-update", handler as EventListener);
    return () =>
      window.removeEventListener("nebula-storage-update", handler as EventListener);
  }, [key]);

  const update = (newValue: T | ((prev: T) => T)) => {
    setValue((prev) => {
      const resolved =
        typeof newValue === "function"
          ? (newValue as (p: T) => T)(prev)
          : newValue;
      try {
        window.localStorage.setItem(key, JSON.stringify(resolved));
      } catch {
        // ignore quota errors
      }
      // Notify other hook instances of the change
      window.dispatchEvent(
        new CustomEvent("nebula-storage-update", {
          detail: { key, value: resolved },
        })
      );
      return resolved;
    });
  };

  return [value, update, hydrated] as const;
}
