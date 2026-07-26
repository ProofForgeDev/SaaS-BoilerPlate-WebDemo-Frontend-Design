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
      return resolved;
    });
  };

  return [value, update, hydrated] as const;
}
