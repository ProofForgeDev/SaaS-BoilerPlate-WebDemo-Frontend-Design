"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Activity,
  Users,
  CreditCard,
  Settings,
  KeyRound,
  ChevronLeft,
  Sparkles,
  Zap,
  FolderKanban,
  ScrollText,
  Blocks,
  BarChart3,
} from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { useDashboardStore } from "@/lib/stores/dashboard";
import { useLocalStorage } from "@/lib/hooks/use-local-storage";
import { cn } from "@/lib/utils";

const LATEST_VERSION = "2.5.0";

const NAV = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/projects", label: "Projects", icon: FolderKanban },
  { href: "/integrations", label: "Integrations", icon: Blocks },
  { href: "/activity", label: "Activity", icon: Activity },
  { href: "/team", label: "Team", icon: Users },
  { href: "/billing", label: "Billing", icon: CreditCard },
  { href: "/developers", label: "API & Keys", icon: KeyRound },
  { href: "/changelog", label: "Changelog", icon: ScrollText },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function DashboardSidebar({ plan }: { plan: string }) {
  const pathname = usePathname();
  const { collapsed, toggleCollapsed } = useDashboardStore();
  const [seenVersion] = useLocalStorage("nebula-seen-changelog", "");
  const hasUnseenChangelog = seenVersion !== LATEST_VERSION;

  return (
    <aside
      className={cn(
        "sticky top-0 hidden h-screen shrink-0 flex-col border-r border-border/50 bg-sidebar/60 backdrop-blur-xl transition-[width] duration-300 lg:flex",
        collapsed ? "w-[76px]" : "w-64"
      )}
    >
      <div className="flex h-16 items-center justify-between px-4">
        <Link href="/" className={cn(collapsed && "mx-auto")}>
          <Logo showWordmark={!collapsed} size={28} />
        </Link>
        {!collapsed && (
          <button
            onClick={toggleCollapsed}
            aria-label="Collapse sidebar"
            className="grid h-7 w-7 place-items-center rounded-md text-foreground/50 hover:bg-accent hover:text-foreground"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
        )}
      </div>

      {collapsed && (
        <button
          onClick={toggleCollapsed}
          aria-label="Expand sidebar"
          className="mx-auto mb-2 grid h-7 w-7 place-items-center rounded-md text-foreground/50 hover:bg-accent hover:text-foreground"
        >
          <ChevronLeft className="h-4 w-4 rotate-180" />
        </button>
      )}

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 scrollbar-thin">
        {NAV.map((item) => {
          const active =
            pathname === item.href ||
            (item.href !== "/dashboard" && pathname.startsWith(item.href));
          const showNewBadge = item.href === "/changelog" && !active && hasUnseenChangelog;
          return (
            <Link
              key={item.href}
              href={item.href}
              title={collapsed ? item.label : undefined}
              className={cn(
                "group relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all",
                active
                  ? "bg-brand-gradient-soft text-foreground"
                  : "text-foreground/60 hover:bg-accent/60 hover:text-foreground",
                collapsed && "justify-center px-2"
              )}
            >
              {active && (
                <span className="absolute left-0 top-1/2 h-5 w-1 -translate-y-1/2 rounded-r-full bg-brand-gradient" />
              )}
              <item.icon className="h-[18px] w-[18px] shrink-0" />
              {!collapsed && <span>{item.label}</span>}
              {showNewBadge && (
                <span className="absolute right-2 top-1/2 -translate-y-1/2">
                  <span className="relative flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand-gradient opacity-75" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-brand-gradient" />
                  </span>
                </span>
              )}
              {showNewBadge && collapsed && (
                <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-brand-gradient" />
              )}
            </Link>
          );
        })}
      </nav>

      {/* Upgrade card */}
      {!collapsed && plan === "free" && (
        <div className="m-3 overflow-hidden rounded-xl border border-border/60 bg-brand-gradient-soft p-4">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4" />
            <span className="text-sm font-semibold">Upgrade to Pro</span>
          </div>
          <p className="mt-1.5 text-xs text-foreground/60">
            Unlock unlimited projects, 1M API calls, and priority support.
          </p>
          <Button asChild size="sm" className="mt-3 w-full">
            <Link href="/billing">
              <Zap className="mr-1.5 h-3.5 w-3.5" /> Upgrade
            </Link>
          </Button>
        </div>
      )}
      {!collapsed && plan !== "free" && (
        <div className="m-3 rounded-xl border border-border/50 bg-card/40 p-3">
          <div className="flex items-center justify-between">
            <span className="text-xs text-foreground/55">Current plan</span>
            <span className="rounded-full bg-brand-gradient px-2 py-0.5 text-[10px] font-semibold uppercase text-white">
              {plan}
            </span>
          </div>
        </div>
      )}
    </aside>
  );
}
