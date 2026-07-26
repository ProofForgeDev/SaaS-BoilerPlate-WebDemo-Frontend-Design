"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { signOut } from "next-auth/react";
import { useTheme } from "next-themes";
import {
  LayoutDashboard,
  Activity,
  Users,
  CreditCard,
  KeyRound,
  Settings,
  Moon,
  Sun,
  LogOut,
  Plus,
  Search,
  FolderKanban,
  ScrollText,
  Blocks,
  BarChart3,
  type LucideIcon,
} from "lucide-react";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from "@/components/ui/command";

type Command = {
  label: string;
  icon: LucideIcon;
  action: () => void;
  shortcut?: string;
  group: string;
  keywords?: string;
};

export function CommandPalette({
  user,
  open,
  onOpenChange,
}: {
  user: { name?: string | null; email: string };
  open: boolean;
  onOpenChange: (v: boolean) => void;
}) {
  const router = useRouter();
  const { theme, setTheme } = useTheme();

  // Global ⌘K / Ctrl+K listener (toggles)
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        onOpenChange(!open);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [open, onOpenChange]);

  const navigate = (href: string) => {
    onOpenChange(false);
    router.push(href);
  };

  const isDark = theme === "dark";

  const commands: Command[] = [
    // Navigation
    {
      label: "Go to Overview",
      icon: LayoutDashboard,
      action: () => navigate("/dashboard"),
      shortcut: "G D",
      group: "Navigation",
      keywords: "dashboard home",
    },
    {
      label: "Go to Analytics",
      icon: BarChart3,
      action: () => navigate("/analytics"),
      shortcut: "G N",
      group: "Navigation",
      keywords: "analytics insights charts metrics cohort retention revenue",
    },
    {
      label: "Go to Projects",
      icon: FolderKanban,
      action: () => navigate("/projects"),
      shortcut: "G P",
      group: "Navigation",
      keywords: "project create apps workspace",
    },
    {
      label: "Go to Integrations",
      icon: Blocks,
      action: () => navigate("/integrations"),
      shortcut: "G I",
      group: "Navigation",
      keywords: "integrations marketplace connect stripe slack github",
    },
    {
      label: "Go to Activity",
      icon: Activity,
      action: () => navigate("/activity"),
      shortcut: "G A",
      group: "Navigation",
      keywords: "log events audit",
    },
    {
      label: "Go to Team",
      icon: Users,
      action: () => navigate("/team"),
      shortcut: "G T",
      group: "Navigation",
      keywords: "members invite roles",
    },
    {
      label: "Go to Billing",
      icon: CreditCard,
      action: () => navigate("/billing"),
      shortcut: "G B",
      group: "Navigation",
      keywords: "subscription plan stripe invoice",
    },
    {
      label: "Go to API & Keys",
      icon: KeyRound,
      action: () => navigate("/developers"),
      shortcut: "G K",
      group: "Navigation",
      keywords: "developer api-keys openapi docs",
    },
    {
      label: "Go to Settings",
      icon: Settings,
      action: () => navigate("/settings"),
      shortcut: "G S",
      group: "Navigation",
      keywords: "profile security account",
    },
    {
      label: "Go to Changelog",
      icon: ScrollText,
      action: () => navigate("/changelog"),
      shortcut: "G C",
      group: "Navigation",
      keywords: "what's new updates versions release notes",
    },
    // Actions
    {
      label: "Create project",
      icon: FolderKanban,
      action: () => navigate("/projects"),
      shortcut: "C P",
      group: "Actions",
      keywords: "new project app",
    },
    {
      label: "Create API key",
      icon: Plus,
      action: () => navigate("/developers"),
      shortcut: "C K",
      group: "Actions",
      keywords: "generate token secret",
    },
    {
      label: "Invite team member",
      icon: Users,
      action: () => navigate("/team"),
      shortcut: "C I",
      group: "Actions",
      keywords: "add member invite",
    },
    {
      label: "Upgrade plan",
      icon: CreditCard,
      action: () => navigate("/billing"),
      shortcut: "C U",
      group: "Actions",
      keywords: "subscribe pro enterprise",
    },
    // Theme
    {
      label: isDark ? "Switch to light theme" : "Switch to dark theme",
      icon: isDark ? Sun : Moon,
      action: () => {
        setTheme(isDark ? "light" : "dark");
        onOpenChange(false);
      },
      shortcut: "⇧ T",
      group: "Preferences",
      keywords: "theme dark light mode toggle",
    },
    // Account
    {
      label: "Sign out",
      icon: LogOut,
      action: () => {
        onOpenChange(false);
        signOut({ callbackUrl: "/" });
      },
      group: "Account",
      keywords: "logout exit quit",
    },
  ];

  return (
    <CommandDialog open={open} onOpenChange={onOpenChange} className="max-w-xl">
      <CommandInput placeholder="Search commands, pages, actions…" />
      <CommandList className="max-h-[420px]">
        <CommandEmpty>No results found.</CommandEmpty>
        {["Navigation", "Actions", "Preferences", "Account"].map((group) => {
          const items = commands.filter((c) => c.group === group);
          if (items.length === 0) return null;
          return (
            <CommandGroup key={group} heading={group}>
              {items.map((cmd) => (
                <CommandItem
                  key={cmd.label}
                  value={`${cmd.label} ${cmd.keywords ?? ""}`}
                  onSelect={() => cmd.action()}
                  className="group"
                >
                  <cmd.icon className="mr-2 h-4 w-4 text-foreground/60 transition-colors group-data-[selected=true]:text-foreground" />
                  <span>{cmd.label}</span>
                  {cmd.shortcut && (
                    <CommandShortcut>{cmd.shortcut}</CommandShortcut>
                  )}
                </CommandItem>
              ))}
            </CommandGroup>
          );
        })}
        <CommandSeparator />
        <div className="flex items-center justify-between px-3 py-2 text-[11px] text-foreground/40">
          <span className="flex items-center gap-1.5">
            <Search className="h-3 w-3" />
            Signed in as {user.email}
          </span>
          <span>↵ to run · esc to close</span>
        </div>
      </CommandList>
    </CommandDialog>
  );
}
