"use client";

import { createContext, useContext, useEffect, useState, useCallback } from "react";

export type AccentPreset = {
  id: string;
  name: string;
  // [primary, secondary, tertiary] for the gradient
  colors: [string, string, string];
  // single primary color for --primary, --ring, --sidebar-primary
  primary: string;
  // lighter primary for hover/glow
  primaryLight: string;
};

export const ACCENT_PRESETS: AccentPreset[] = [
  {
    id: "indigo",
    name: "Indigo",
    colors: ["oklch(0.65 0.24 285)", "oklch(0.7 0.2 330)", "oklch(0.72 0.2 360)"],
    primary: "oklch(0.65 0.24 285)",
    primaryLight: "oklch(0.7 0.22 295)",
  },
  {
    id: "violet",
    name: "Violet",
    colors: ["oklch(0.62 0.25 295)", "oklch(0.68 0.24 315)", "oklch(0.72 0.22 335)"],
    primary: "oklch(0.62 0.25 295)",
    primaryLight: "oklch(0.68 0.24 310)",
  },
  {
    id: "emerald",
    name: "Emerald",
    colors: ["oklch(0.72 0.19 155)", "oklch(0.7 0.18 175)", "oklch(0.72 0.18 195)"],
    primary: "oklch(0.7 0.19 160)",
    primaryLight: "oklch(0.75 0.18 170)",
  },
  {
    id: "rose",
    name: "Rose",
    colors: ["oklch(0.65 0.24 10)", "oklch(0.7 0.22 350)", "oklch(0.72 0.2 330)"],
    primary: "oklch(0.65 0.24 15)",
    primaryLight: "oklch(0.7 0.22 20)",
  },
  {
    id: "amber",
    name: "Amber",
    colors: ["oklch(0.75 0.18 75)", "oklch(0.72 0.19 55)", "oklch(0.7 0.2 35)"],
    primary: "oklch(0.72 0.19 65)",
    primaryLight: "oklch(0.77 0.18 75)",
  },
  {
    id: "cyan",
    name: "Cyan",
    colors: ["oklch(0.7 0.18 200)", "oklch(0.72 0.16 220)", "oklch(0.7 0.18 240)"],
    primary: "oklch(0.7 0.18 210)",
    primaryLight: "oklch(0.75 0.16 220)",
  },
  {
    id: "sunset",
    name: "Sunset",
    colors: ["oklch(0.7 0.22 50)", "oklch(0.72 0.2 25)", "oklch(0.7 0.22 355)"],
    primary: "oklch(0.7 0.22 40)",
    primaryLight: "oklch(0.75 0.2 50)",
  },
  {
    id: "ocean",
    name: "Ocean",
    colors: ["oklch(0.65 0.2 230)", "oklch(0.7 0.18 210)", "oklch(0.72 0.16 190)"],
    primary: "oklch(0.65 0.2 220)",
    primaryLight: "oklch(0.7 0.18 230)",
  },
];

type AccentContextValue = {
  accent: string;
  setAccent: (id: string) => void;
};

const AccentContext = createContext<AccentContextValue>({
  accent: "indigo",
  setAccent: () => {},
});

function applyAccent(preset: AccentPreset) {
  const root = document.documentElement;
  root.style.setProperty("--primary", preset.primary);
  root.style.setProperty("--ring", preset.primary);
  root.style.setProperty("--sidebar-primary", preset.primary);
  root.style.setProperty("--sidebar-ring", preset.primary);
  // Update chart colors
  root.style.setProperty("--chart-1", preset.colors[0]);
  root.style.setProperty("--chart-2", preset.colors[1]);
  root.style.setProperty("--chart-3", preset.colors[2]);
}

export function AccentProvider({ children }: { children: React.ReactNode }) {
  const [accent, setAccentState] = useState("indigo");

  useEffect(() => {
    // 1. Try server-side preferences first (synced across devices)
    let applied = false;
    fetch("/api/preferences")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.preferences?.accent) {
          const preset = ACCENT_PRESETS.find((p) => p.id === data.preferences.accent);
          if (preset) {
            setAccentState(preset.id);
            applyAccent(preset);
            try {
              localStorage.setItem("nebula-accent", preset.id);
            } catch {
              // ignore
            }
            applied = true;
          }
        }
      })
      .catch(() => {
        // ignore — fall back to localStorage
      });

    // 2. Fallback to localStorage (immediate, while server fetch is in flight)
    let preset: AccentPreset | undefined;
    try {
      const stored = localStorage.getItem("nebula-accent");
      if (stored) {
        preset = ACCENT_PRESETS.find((p) => p.id === stored);
      }
    } catch {
      // ignore
    }
    if (preset && !applied) {
      // Defer setState to avoid cascading renders (lint: set-state-in-effect).
      Promise.resolve().then(() => {
        setAccentState(preset!.id);
        applyAccent(preset!);
      });
    }
  }, []);

  const setAccent = useCallback((id: string) => {
    const preset = ACCENT_PRESETS.find((p) => p.id === id);
    if (!preset) return;
    setAccentState(id);
    applyAccent(preset);
    try {
      localStorage.setItem("nebula-accent", id);
    } catch {
      // ignore
    }
    // Sync to server (fire-and-forget)
    fetch("/api/preferences", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ accent: id }),
    }).catch(() => {
      // ignore — localStorage is the fallback
    });
  }, []);

  return (
    <AccentContext.Provider value={{ accent, setAccent }}>
      {children}
    </AccentContext.Provider>
  );
}

export function useAccent() {
  return useContext(AccentContext);
}
