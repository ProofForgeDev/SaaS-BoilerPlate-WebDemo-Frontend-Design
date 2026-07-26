"use client";

import { useState } from "react";
import {
  Activity,
  User,
  UserPlus,
  UserMinus,
  KeyRound,
  Crown,
  CreditCard,
  LogOut,
  Trash2,
  Ban,
  XCircle,
  Shield,
  Zap,
  Users,
  type LucideIcon,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

const ICONS: Record<string, LucideIcon> = {
  Activity,
  User,
  UserPlus,
  UserMinus,
  KeyRound,
  Crown,
  CreditCard,
  LogOut,
  Trash2,
  Ban,
  XCircle,
  Shield,
  Zap,
  Users,
};

type Item = {
  id: string;
  action: string;
  target: string | null;
  metadata: string | null;
  ip: string | null;
  createdAt: string;
  meta: { icon: string; color: string; label: string };
};

function timeAgo(iso: string) {
  const d = new Date(iso);
  const diff = Date.now() - d.getTime();
  const s = Math.floor(diff / 1000);
  if (s < 60) return `${s}s ago`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const days = Math.floor(h / 24);
  if (days < 7) return `${days}d ago`;
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export function ActivityLogPageClient({ activities }: { activities: Item[] }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"all" | "auth" | "billing" | "team" | "api">("all");

  const filtered = activities.filter((a) => {
    if (filter !== "all") {
      const map: Record<string, string[]> = {
        auth: ["user.", "apikey."],
        billing: ["billing.", "stripe."],
        team: ["team."],
        api: ["apikey."],
      };
      if (!map[filter].some((p) => a.action.startsWith(p))) return false;
    }
    if (query) {
      const q = query.toLowerCase();
      return (
        a.action.toLowerCase().includes(q) ||
        a.target?.toLowerCase().includes(q) ||
        a.meta.label.toLowerCase().includes(q)
      );
    }
    return true;
  });

  // group by day
  const grouped = filtered.reduce<Record<string, Item[]>>((acc, a) => {
    const key = new Date(a.createdAt).toDateString();
    (acc[key] ??= []).push(a);
    return acc;
  }, {});

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <Input
          placeholder="Search events…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="h-9 sm:max-w-xs"
        />
        <div className="flex flex-wrap gap-1">
          {(["all", "auth", "billing", "team", "api"] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={cn(
                "rounded-md px-2.5 py-1 text-xs font-medium capitalize transition-colors",
                filter === f
                  ? "bg-brand-gradient-soft text-foreground"
                  : "text-foreground/55 hover:bg-accent"
              )}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="max-h-[600px] space-y-6 overflow-y-auto scrollbar-thin pr-1">
        {Object.entries(grouped).map(([day, items]) => (
          <div key={day}>
            <div className="sticky top-0 z-10 mb-2 bg-card/80 py-1 text-xs font-medium uppercase tracking-wider text-foreground/45 backdrop-blur">
              {day === new Date().toDateString() ? "Today" : day}
            </div>
            <div className="relative space-y-1 border-l border-border/50 pl-4">
              {items.map((a) => {
                const Icon = ICONS[a.meta.icon] ?? Activity;
                return (
                  <div
                    key={a.id}
                    className="relative flex items-start gap-3 rounded-lg px-2 py-2 transition-colors hover:bg-accent/40"
                  >
                    <span
                      className="absolute -left-[21px] top-3.5 h-2.5 w-2.5 rounded-full ring-4 ring-background"
                      style={{ backgroundColor: a.meta.color }}
                    />
                    <div
                      className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg"
                      style={{ backgroundColor: `${a.meta.color.replace(")", " / 0.15)")}` }}
                    >
                      <Icon className="h-4 w-4" style={{ color: a.meta.color }} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm">
                        <span className="font-medium">{a.meta.label}</span>
                        {a.target && (
                          <>
                            {" · "}
                            <span className="font-mono text-xs text-foreground/70">
                              {a.target}
                            </span>
                          </>
                        )}
                      </p>
                      <p className="text-xs text-foreground/45">
                        {timeAgo(a.createdAt)}
                        {a.ip && ` · ${a.ip}`}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
        {filtered.length === 0 && (
          <div className="py-12 text-center text-sm text-foreground/45">
            No events match your filters.
          </div>
        )}
      </div>
    </div>
  );
}
