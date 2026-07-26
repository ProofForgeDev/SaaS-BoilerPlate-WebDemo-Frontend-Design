"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight, Home } from "lucide-react";
import { cn } from "@/lib/utils";

const ROUTE_NAMES: Record<string, string> = {
  dashboard: "Overview",
  analytics: "Analytics",
  projects: "Projects",
  integrations: "Integrations",
  activity: "Activity",
  team: "Team",
  billing: "Billing",
  developers: "API & Keys",
  changelog: "Changelog",
  settings: "Settings",
};

export function DashboardBreadcrumb() {
  const pathname = usePathname();

  // Skip on the main dashboard (no breadcrumb needed)
  if (pathname === "/dashboard") return null;

  const segments = pathname.split("/").filter(Boolean);

  // Build breadcrumb items
  const items: { label: string; href: string }[] = [];
  let path = "";
  for (const segment of segments) {
    path += `/${segment}`;
    const label = ROUTE_NAMES[segment] ?? segment;
    items.push({ label, href: path });
  }

  if (items.length === 0) return null;

  return (
    <nav
      aria-label="Breadcrumb"
      className="flex items-center gap-1.5 text-xs text-foreground/50"
    >
      <Link
        href="/dashboard"
        className="flex items-center gap-1 transition-colors hover:text-foreground"
      >
        <Home className="h-3 w-3" />
      </Link>
      {items.map((item, i) => {
        const isLast = i === items.length - 1;
        return (
          <span key={item.href} className="flex items-center gap-1.5">
            <ChevronRight className="h-3 w-3 text-foreground/30" />
            {isLast ? (
              <span className="font-medium text-foreground/70">{item.label}</span>
            ) : (
              <Link
                href={item.href}
                className="transition-colors hover:text-foreground"
              >
                {item.label}
              </Link>
            )}
          </span>
        );
      })}
    </nav>
  );
}
