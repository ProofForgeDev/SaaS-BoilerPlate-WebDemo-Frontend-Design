"use client";

import { useEffect } from "react";
import { useLocalStorage } from "@/lib/hooks/use-local-storage";

const LATEST_VERSION = "2.5.0";

/**
 * Marks the current changelog version as "seen" in localStorage so the
 * sidebar "what's new" badge disappears after the user visits the page.
 */
export function ChangelogSeenMarker() {
  const [, setSeenVersion] = useLocalStorage("nebula-seen-changelog", "");

  useEffect(() => {
    setSeenVersion(LATEST_VERSION);
  }, [setSeenVersion]);

  return null;
}
