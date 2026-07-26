"use client";

import { useState, useMemo } from "react";
import { Search, Sparkles, Palette, FolderKanban, Users, Zap, type LucideIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

const ICON_MAP: Record<string, LucideIcon> = {
  Palette,
  FolderKanban,
  Users,
  Zap,
  Sparkles,
};

type Version = {
  version: string;
  date: string;
  tag: string | null;
  title: string;
  iconName: string;
  color: string;
  items: { type: string; text: string }[];
};

const TYPE_STYLES: Record<string, { label: string; className: string }> = {
  feature: { label: "New", className: "bg-emerald-500/15 text-emerald-400" },
  improvement: { label: "Improved", className: "bg-blue-500/15 text-blue-400" },
  fix: { label: "Fixed", className: "bg-amber-500/15 text-amber-400" },
  security: { label: "Security", className: "bg-purple-500/15 text-purple-400" },
};

const TYPE_FILTERS: { id: string; label: string }[] = [
  { id: "all", label: "All" },
  { id: "feature", label: "New" },
  { id: "improvement", label: "Improved" },
  { id: "fix", label: "Fixed" },
  { id: "security", label: "Security" },
];

export function ChangelogTimeline({ versions }: { versions: Version[] }) {
  const [query, setQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");

  const filtered = useMemo(() => {
    return versions
      .map((v) => ({
        ...v,
        items: v.items.filter((item) => {
          if (typeFilter !== "all" && item.type !== typeFilter) return false;
          if (query) {
            const q = query.toLowerCase();
            return (
              item.text.toLowerCase().includes(q) ||
              v.title.toLowerCase().includes(q) ||
              v.version.toLowerCase().includes(q)
            );
          }
          return true;
        }),
      }))
      .filter((v) => v.items.length > 0);
  }, [versions, query, typeFilter]);

  const totalItems = filtered.reduce((s, v) => s + v.items.length, 0);

  return (
    <>
      {/* Search + filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foreground/40" />
          <Input
            placeholder="Search changelog…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="pl-9"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {TYPE_FILTERS.map((f) => (
            <button
              key={f.id}
              onClick={() => setTypeFilter(f.id)}
              className={cn(
                "rounded-full px-2.5 py-1 text-xs font-medium transition-colors",
                typeFilter === f.id
                  ? "bg-brand-gradient-soft text-foreground"
                  : "text-foreground/55 hover:bg-accent"
              )}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Results count */}
      {(query || typeFilter !== "all") && (
        <p className="text-xs text-foreground/45">
          {totalItems} items in {filtered.length} releases
        </p>
      )}

      {/* Empty state */}
      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <div className="grid h-14 w-14 place-items-center rounded-2xl bg-brand-gradient-soft">
            <Search className="h-7 w-7 text-foreground/50" />
          </div>
          <h3 className="mt-4 text-base font-semibold">No results</h3>
          <p className="mt-1 text-sm text-foreground/55">
            Try a different search term or filter.
          </p>
        </div>
      ) : (
        /* Timeline */
        <div className="relative">
          {/* Vertical line */}
          <div className="absolute left-[19px] top-2 bottom-2 w-px bg-border/60 sm:left-[27px]" />

          <div className="space-y-8">
            {filtered.map((v) => (
              <div key={v.version} className="relative pl-12 sm:pl-16">
                {/* Node */}
                <div
                  className="absolute left-0 top-1 grid h-10 w-10 place-items-center rounded-xl border border-border/60 bg-card text-white shadow-lg sm:h-14 sm:w-14"
                  style={{ backgroundColor: v.color }}
                >
                  {(() => {
                    const Icon = ICON_MAP[v.iconName] ?? Sparkles;
                    return <Icon className="h-5 w-5 sm:h-6 sm:w-6" />;
                  })()}
                </div>

                {/* Content */}
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-lg font-semibold">v{v.version}</span>
                    <span className="text-xs text-foreground/45">{v.date}</span>
                    {v.tag === "latest" && (
                      <Badge className="bg-brand-gradient text-white">Latest</Badge>
                    )}
                  </div>
                  <p className="text-sm font-medium text-foreground/80">{v.title}</p>

                  <ul className="space-y-1.5 pt-1">
                    {v.items.map((item, i) => {
                      const style = TYPE_STYLES[item.type] ?? TYPE_STYLES.feature;
                      return (
                        <li key={i} className="flex items-start gap-2.5 text-sm">
                          <span
                            className={cn(
                              "mt-0.5 shrink-0 rounded-full px-1.5 py-0.5 text-[10px] font-medium",
                              style.className
                            )}
                          >
                            {style.label}
                          </span>
                          <span className="text-foreground/70">{item.text}</span>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </>
  );
}
