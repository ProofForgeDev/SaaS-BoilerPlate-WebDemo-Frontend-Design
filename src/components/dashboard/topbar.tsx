"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { signOut } from "next-auth/react";
import { useRouter, usePathname } from "next/navigation";
import {
  Search,
  Menu,
  LogOut,
  User as UserIcon,
  Settings as SettingsIcon,
  CreditCard,
  ChevronsUpDown,
  Plus,
  Bell,
  Loader2,
  LayoutDashboard,
  Activity,
  Users,
  KeyRound,
  FolderKanban,
  ScrollText,
  Blocks,
  BarChart3,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/brand/theme-toggle";
import { Logo } from "@/components/brand/logo";
import { CommandPalette } from "@/components/dashboard/command-palette";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

const MOBILE_NAV = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/projects", label: "Projects", icon: FolderKanban },
  { href: "/integrations", label: "Integrations", icon: Blocks },
  { href: "/activity", label: "Activity", icon: Activity },
  { href: "/team", label: "Team", icon: Users },
  { href: "/billing", label: "Billing", icon: CreditCard },
  { href: "/developers", label: "API & Keys", icon: KeyRound },
  { href: "/changelog", label: "Changelog", icon: ScrollText },
  { href: "/settings", label: "Settings", icon: SettingsIcon },
];

type Notification = {
  id: string;
  title: string;
  desc: string;
  time: string;
  unread: boolean;
  type: "billing" | "team" | "system" | "api";
};

export function DashboardTopbar({
  user,
}: {
  user: { name?: string | null; email: string; plan?: string };
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [sheetOpen, setSheetOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [notifs, setNotifs] = useState<Notification[]>([]);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifLoading, setNotifLoading] = useState(false);

  // Fetch real notifications from ActivityLog
  const fetchNotifs = useCallback(async () => {
    setNotifLoading(true);
    try {
      const res = await fetch("/api/notifications");
      if (res.ok) {
        const data = await res.json();
        setNotifs(data.notifications ?? []);
      }
    } catch {
      // silent fail
    } finally {
      setNotifLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchNotifs();
  }, [fetchNotifs, pathname]);

  const initials = (user.name || user.email)
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const pageTitle = MOBILE_NAV.find((n) =>
    pathname === n.href || (n.href !== "/dashboard" && pathname.startsWith(n.href))
  )?.label ?? "Overview";

  const unreadCount = notifs.filter((n) => n.unread).length;

  const markAllRead = () => {
    setNotifs((prev) => prev.map((n) => ({ ...n, unread: false })));
  };

  return (
    <>
      <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-border/50 bg-background/70 px-4 backdrop-blur-xl sm:px-6">
        {/* Mobile nav */}
        <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
          <SheetTrigger asChild>
            <button
              aria-label="Open menu"
              className="grid h-9 w-9 place-items-center rounded-lg border border-border/60 lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
          </SheetTrigger>
          <SheetContent side="left" className="w-72 p-0">
            <SheetTitle className="sr-only">Navigation</SheetTitle>
            <div className="flex h-16 items-center border-b border-border/50 px-5">
              <Logo />
            </div>
            <nav className="space-y-1 p-3">
              {MOBILE_NAV.map((item) => {
                const active =
                  pathname === item.href ||
                  (item.href !== "/dashboard" && pathname.startsWith(item.href));
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setSheetOpen(false)}
                    className={cn(
                      "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium",
                      active
                        ? "bg-brand-gradient-soft text-foreground"
                        : "text-foreground/60 hover:bg-accent"
                    )}
                  >
                    <item.icon className="h-[18px] w-[18px]" />
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </SheetContent>
        </Sheet>

        <div className="hidden lg:block">
          <h1 className="text-base font-semibold">{pageTitle}</h1>
        </div>

        {/* Search — opens command palette */}
        <button
          onClick={() => setPaletteOpen(true)}
          className="relative ml-auto hidden h-9 w-64 items-center rounded-lg border border-border/60 bg-background/50 text-left text-sm text-foreground/45 transition-colors hover:bg-accent/40 md:flex"
        >
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foreground/40" />
          <span className="pl-9">Search…</span>
          <kbd className="pointer-events-none absolute right-2.5 top-1/2 hidden -translate-y-1/2 rounded border border-border/60 bg-muted px-1.5 py-0.5 text-[10px] text-foreground/50 lg:block">
            ⌘K
          </kbd>
        </button>

        {/* Mobile search icon */}
        <button
          onClick={() => setPaletteOpen(true)}
          aria-label="Search"
          className="ml-auto grid h-9 w-9 place-items-center rounded-lg border border-border/60 md:hidden"
        >
          <Search className="h-4 w-4" />
        </button>

        {/* New project */}
        <Button
          size="sm"
          className="hidden bg-brand-gradient text-white hover:opacity-90 md:ml-0 sm:inline-flex"
          onClick={() => router.push("/projects")}
        >
          <Plus className="mr-1 h-3.5 w-3.5" /> New project
        </Button>

        {/* Notifications */}
        <DropdownMenu open={notifOpen} onOpenChange={setNotifOpen}>
          <DropdownMenuTrigger asChild>
            <button
              aria-label="Notifications"
              className="relative grid h-9 w-9 place-items-center rounded-lg border border-border/60 bg-background/40 text-foreground/70 transition-colors hover:bg-accent hover:text-foreground"
            >
              <Bell className="h-4 w-4" />
              {unreadCount > 0 && (
                <span className="absolute -right-1 -top-1 grid h-4 min-w-4 place-items-center rounded-full bg-brand-gradient px-1 text-[10px] font-semibold text-white">
                  {unreadCount}
                </span>
              )}
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-80 p-0">
            <div className="flex items-center justify-between border-b border-border/50 px-4 py-3">
              <span className="text-sm font-semibold">Notifications</span>
              {unreadCount > 0 && (
                <button
                  onClick={markAllRead}
                  className="text-xs text-foreground/55 hover:text-foreground"
                >
                  Mark all read
                </button>
              )}
            </div>
            <div className="max-h-80 overflow-y-auto scrollbar-thin">
              {notifLoading ? (
                <div className="flex items-center justify-center gap-2 px-4 py-10 text-sm text-foreground/50">
                  <Loader2 className="h-4 w-4 animate-spin" /> Loading…
                </div>
              ) : notifs.length === 0 ? (
                <div className="flex flex-col items-center justify-center gap-2 px-4 py-10 text-center">
                  <Bell className="h-6 w-6 text-foreground/30" />
                  <p className="text-sm text-foreground/50">No notifications yet</p>
                  <p className="text-xs text-foreground/35">Activity will appear here.</p>
                </div>
              ) : (
                notifs.map((n) => {
                  return (
                    <button
                      key={n.id}
                      onClick={() => setNotifOpen(false)}
                      className="flex w-full items-start gap-3 border-b border-border/40 px-4 py-3 text-left transition-colors hover:bg-accent/40 last:border-0"
                    >
                      <span
                        className={cn(
                          "mt-1.5 h-2 w-2 shrink-0 rounded-full",
                          n.unread ? "bg-brand-gradient" : "bg-transparent"
                        )}
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <p className={cn("text-sm", n.unread ? "font-medium" : "text-foreground/70")}>
                            {n.title}
                          </p>
                          <span className="shrink-0 text-[11px] text-foreground/40">{n.time}</span>
                        </div>
                        <p className="mt-0.5 text-xs text-foreground/55">{n.desc}</p>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
            <div className="border-t border-border/50 p-2">
              <Button asChild variant="ghost" size="sm" className="w-full text-xs">
                <Link href="/activity">
                  <Activity className="mr-1.5 h-3 w-3" /> View all activity
                </Link>
              </Button>
            </div>
          </DropdownMenuContent>
        </DropdownMenu>

        <ThemeToggle />

        {/* User menu */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="flex items-center gap-2 rounded-lg border border-border/60 bg-background/40 px-2 py-1.5 transition-colors hover:bg-accent">
              <Avatar className="h-7 w-7">
                <AvatarFallback className="bg-brand-gradient text-[11px] font-semibold text-white">
                  {initials}
                </AvatarFallback>
              </Avatar>
              <span className="hidden text-sm font-medium sm:block">
                {user.name?.split(" ")[0] ?? user.email.split("@")[0]}
              </span>
              <ChevronsUpDown className="h-3.5 w-3.5 text-foreground/40" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-60">
            <DropdownMenuLabel>
              <div className="flex flex-col">
                <span className="text-sm font-medium">{user.name ?? "User"}</span>
                <span className="truncate text-xs font-normal text-foreground/55">
                  {user.email}
                </span>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link href="/settings">
                <UserIcon className="mr-2 h-4 w-4" /> Profile
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link href="/billing">
                <CreditCard className="mr-2 h-4 w-4" /> Billing
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setPaletteOpen(true)}>
              <Search className="mr-2 h-4 w-4" /> Command palette
              <span className="ml-auto text-[10px] text-foreground/40">⌘K</span>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link href="/settings">
                <SettingsIcon className="mr-2 h-4 w-4" /> Settings
              </Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={() => signOut({ callbackUrl: "/" })}
              className="text-destructive focus:text-destructive"
            >
              <LogOut className="mr-2 h-4 w-4" /> Sign out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </header>

      <CommandPalette user={user} open={paletteOpen} onOpenChange={setPaletteOpen} />
    </>
  );
}
