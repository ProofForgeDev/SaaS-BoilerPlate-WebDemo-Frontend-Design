"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { signOut } from "next-auth/react";
import { useTheme } from "next-themes";

const G_SHORTCUTS: Record<string, string> = {
  d: "/dashboard",
  n: "/analytics",
  p: "/projects",
  i: "/integrations",
  a: "/activity",
  t: "/team",
  b: "/billing",
  k: "/developers",
  s: "/settings",
  c: "/changelog",
};

/**
 * Global keyboard shortcut hook for the dashboard.
 * Handles: g + letter (navigation), shift+T (theme), shift+Q (sign out).
 * Ignores keys typed in inputs/textareas.
 */
export function useGlobalShortcuts() {
  const router = useRouter();
  const { theme, setTheme } = useTheme();
  const gPressed = useRef(false);
  const gTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      const isTyping =
        target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.isContentEditable ||
        target.tagName === "SELECT";

      // Don't intercept if a modifier is held (let ⌘K, Ctrl+C, etc. through)
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      // g + letter navigation
      if (e.key.toLowerCase() === "g" && !isTyping && !gPressed.current) {
        gPressed.current = true;
        if (gTimeout.current) clearTimeout(gTimeout.current);
        gTimeout.current = setTimeout(() => {
          gPressed.current = false;
        }, 800);
        return;
      }

      if (gPressed.current && !isTyping) {
        const dest = G_SHORTCUTS[e.key.toLowerCase()];
        if (dest) {
          e.preventDefault();
          router.push(dest);
          gPressed.current = false;
          if (gTimeout.current) clearTimeout(gTimeout.current);
          return;
        }
      }

      // Shift + T: toggle theme
      if (e.shiftKey && e.key.toLowerCase() === "t" && !isTyping) {
        e.preventDefault();
        setTheme(theme === "dark" ? "light" : "dark");
        return;
      }

      // Shift + Q: sign out
      if (e.shiftKey && e.key.toLowerCase() === "q" && !isTyping) {
        e.preventDefault();
        signOut({ callbackUrl: "/" });
        return;
      }
    };

    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [router, theme, setTheme]);
}
