"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { signOut } from "next-auth/react";
import { useTheme } from "next-themes";
import {
  Command,
  CornerDownLeft,
  Search,
  ArrowRight,
  Moon,
  Sun,
  LogOut,
  type LucideIcon,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

type Shortcut = {
  keys: string[];
  label: string;
  icon: LucideIcon;
  action?: () => void;
  href?: string;
};

export function KeyboardShortcutsOverlay() {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const { theme, setTheme } = useTheme();

  // Listen for "?" key (when not typing in an input)
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      const isTyping =
        target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.isContentEditable ||
        target.tagName === "SELECT";

      if (e.key === "?" && !isTyping && !e.metaKey && !e.ctrlKey && !e.altKey) {
        e.preventDefault();
        setOpen((v) => !v);
      }
      if (e.key === "Escape") {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  const shortcuts: { group: string; items: Shortcut[] }[] = [
    {
      group: "Navigation",
      items: [
        { keys: ["G", "D"], label: "Go to Dashboard", icon: Command, href: "/dashboard" },
        { keys: ["G", "P"], label: "Go to Projects", icon: Command, href: "/projects" },
        { keys: ["G", "A"], label: "Go to Activity", icon: Command, href: "/activity" },
        { keys: ["G", "T"], label: "Go to Team", icon: Command, href: "/team" },
        { keys: ["G", "B"], label: "Go to Billing", icon: Command, href: "/billing" },
        { keys: ["G", "K"], label: "Go to API & Keys", icon: Command, href: "/developers" },
        { keys: ["G", "S"], label: "Go to Settings", icon: Command, href: "/settings" },
      ],
    },
    {
      group: "Actions",
      items: [
        { keys: ["⌘", "K"], label: "Open command palette", icon: Search },
        { keys: ["?"], label: "Show this help", icon: Command },
        { keys: ["⇧", "T"], label: "Toggle theme", icon: theme === "dark" ? Sun : Moon, action: () => setTheme(theme === "dark" ? "light" : "dark") },
        { keys: ["⇧", "Q"], label: "Sign out", icon: LogOut, action: () => signOut({ callbackUrl: "/" }) },
      ],
    },
  ];

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="max-w-lg gap-0 p-0">
        <DialogHeader className="border-b border-border/50 px-5 py-4">
          <DialogTitle className="flex items-center gap-2 text-base">
            <Command className="h-4 w-4" /> Keyboard shortcuts
          </DialogTitle>
          <DialogDescription className="text-xs">
            Press the keys in sequence. Navigate the dashboard without touching your mouse.
          </DialogDescription>
        </DialogHeader>

        <div className="max-h-[60vh] overflow-y-auto scrollbar-thin p-5">
          {shortcuts.map((section) => (
            <div key={section.group} className="mb-5 last:mb-0">
              <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-foreground/45">
                {section.group}
              </h3>
              <div className="space-y-1">
                {section.items.map((s) => (
                  <button
                    key={s.label}
                    onClick={() => {
                      setOpen(false);
                      if (s.action) s.action();
                      if (s.href) router.push(s.href);
                    }}
                    className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left transition-colors hover:bg-accent/40"
                  >
                    <span className="flex items-center gap-2.5 text-sm text-foreground/75">
                      <s.icon className="h-3.5 w-3.5 text-foreground/45" />
                      {s.label}
                    </span>
                    <span className="flex items-center gap-1">
                      {s.keys.map((k, i) => (
                        <span key={i} className="flex items-center gap-1">
                          {i > 0 && <span className="text-foreground/30">·</span>}
                          <kbd className="min-w-6 rounded border border-border/60 bg-muted px-1.5 py-0.5 text-center font-mono text-[11px] font-medium text-foreground/70">
                            {k}
                          </kbd>
                        </span>
                      ))}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="flex items-center justify-between border-t border-border/50 px-5 py-3 text-[11px] text-foreground/45">
          <span className="flex items-center gap-1.5">
            <CornerDownLeft className="h-3 w-3" /> Click a shortcut to run it
          </span>
          <span className="flex items-center gap-1">
            <kbd className="rounded border border-border/60 bg-muted px-1.5 py-0.5 font-mono text-[10px]">
              esc
            </kbd>
            to close
          </span>
        </div>
      </DialogContent>
    </Dialog>
  );
}
