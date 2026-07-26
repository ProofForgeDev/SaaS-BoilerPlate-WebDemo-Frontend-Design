"use client";

import { useGlobalShortcuts } from "@/lib/hooks/use-global-shortcuts";
import { KeyboardShortcutsOverlay } from "@/components/dashboard/keyboard-shortcuts";

export function DashboardEnhancements() {
  useGlobalShortcuts();
  return <KeyboardShortcutsOverlay />;
}
