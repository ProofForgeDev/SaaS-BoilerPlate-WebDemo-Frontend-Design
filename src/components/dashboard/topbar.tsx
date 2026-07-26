"use client";

import { useState } from "react";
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
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ThemeToggle } from "@/components/brand/theme-toggle";
import { Logo } from "@/components/brand/logo";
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
import { useDashboardStore } from "@/lib/stores/dashboard";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  Activity,
  Users,
  KeyRound,
} from "lucide-react";

const MOBILE_NAV = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/activity", label: "Activity", icon: Activity },
  { href: "/team", label: "Team", icon: Users },
  { href: "/billing", label: "Billing", icon: CreditCard },
  { href: "/developers", label: "API & Keys", icon: KeyRound },
  { href: "/settings", label: "Settings", icon: SettingsIcon },
];

export function DashboardTopbar({
  user,
}: {
  user: { name?: string | null; email: string; plan?: string };
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { setMobileOpen } = useDashboardStore();
  const [sheetOpen, setSheetOpen] = useState(false);

  const initials = (user.name || user.email)
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const pageTitle = MOBILE_NAV.find((n) =>
    pathname === n.href || (n.href !== "/dashboard" && pathname.startsWith(n.href))
  )?.label ?? "Overview";

  return (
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

      {/* Search */}
      <div className="relative ml-auto hidden w-64 md:block">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foreground/40" />
        <Input
          placeholder="Search…"
          className="h-9 bg-background/50 pl-9 text-sm"
        />
        <kbd className="pointer-events-none absolute right-2.5 top-1/2 hidden -translate-y-1/2 rounded border border-border/60 bg-muted px-1.5 py-0.5 text-[10px] text-foreground/50 lg:block">
          ⌘K
        </kbd>
      </div>

      <Button
        size="sm"
        asChild
        className="ml-auto hidden bg-brand-gradient text-white hover:opacity-90 md:ml-0 sm:inline-flex"
      >
        <Link href="/dashboard">
          <Plus className="mr-1 h-3.5 w-3.5" /> New project
        </Link>
      </Button>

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
  );
}
