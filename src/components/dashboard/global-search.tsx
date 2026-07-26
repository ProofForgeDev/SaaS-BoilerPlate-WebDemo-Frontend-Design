"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  Search,
  FolderKanban,
  Activity,
  Users,
  KeyRound,
  Webhook,
  LayoutDashboard,
  BarChart3,
  Blocks,
  CreditCard,
  ScrollText,
  Settings,
  Loader2,
  type LucideIcon,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

type SearchResult = {
  id: string;
  type: string;
  title: string;
  subtitle?: string;
  href: string;
  icon: string;
};

const ICONS: Record<string, LucideIcon> = {
  FolderKanban,
  Activity,
  Users,
  KeyRound,
  Webhook,
  LayoutDashboard,
  BarChart3,
  Blocks,
  CreditCard,
  ScrollText,
  Settings,
};

const TYPE_LABELS: Record<string, string> = {
  project: "Project",
  activity: "Activity",
  team: "Team member",
  apikey: "API key",
  webhook: "Webhook",
  page: "Page",
};

export function GlobalSearch() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const search = useCallback(async (q: string) => {
    if (q.trim().length < 1) {
      setResults([]);
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`/api/search?q=${encodeURIComponent(q)}`);
      if (res.ok) {
        const data = await res.json();
        setResults(data.results ?? []);
        setActiveIndex(0);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => search(query), 200);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [query, search]);

  // Close on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((i) => Math.min(i + 1, results.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter" && results[activeIndex]) {
      e.preventDefault();
      router.push(results[activeIndex].href);
      setOpen(false);
      setQuery("");
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  };

  return (
    <div ref={containerRef} className="relative w-full max-w-md">
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foreground/40" />
        <Input
          placeholder="Search projects, people, activity…"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={handleKeyDown}
          className="h-9 bg-background/50 pl-9 pr-9 text-sm"
        />
        {loading && (
          <Loader2 className="absolute right-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 animate-spin text-foreground/40" />
        )}
        {!loading && query && (
          <button
            onClick={() => {
              setQuery("");
              setResults([]);
            }}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-foreground/40 hover:text-foreground"
          >
            ✕
          </button>
        )}
      </div>

      {open && query.trim() && (
        <div className="absolute left-0 right-0 top-full z-50 mt-2 max-h-96 overflow-y-auto rounded-xl border border-border/60 glass-strong p-1.5 shadow-2xl scrollbar-thin">
          {results.length === 0 && !loading ? (
            <div className="px-3 py-8 text-center">
              <Search className="mx-auto mb-2 h-6 w-6 text-foreground/30" />
              <p className="text-sm text-foreground/50">No results for &ldquo;{query}&rdquo;</p>
              <p className="mt-1 text-xs text-foreground/35">Try searching for projects, people, or pages</p>
            </div>
          ) : (
            <div className="space-y-0.5">
              {results.map((r, i) => {
                const Icon = ICONS[r.icon] ?? Search;
                return (
                  <button
                    key={r.id}
                    onClick={() => {
                      router.push(r.href);
                      setOpen(false);
                      setQuery("");
                    }}
                    className={cn(
                      "flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-left transition-colors",
                      i === activeIndex ? "bg-accent" : "hover:bg-accent/50"
                    )}
                  >
                    <div className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-brand-gradient-soft">
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{r.title}</p>
                      {r.subtitle && (
                        <p className="truncate text-xs text-foreground/45">{r.subtitle}</p>
                      )}
                    </div>
                    <span className="shrink-0 rounded-full bg-muted/50 px-2 py-0.5 text-[10px] font-medium text-foreground/50">
                      {TYPE_LABELS[r.type] ?? r.type}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
          <div className="mt-1 flex items-center justify-between border-t border-border/40 px-2.5 py-1.5 text-[10px] text-foreground/35">
            <span className="flex items-center gap-1">
              <kbd className="rounded border border-border/60 bg-muted px-1 py-0.5 font-mono">↑↓</kbd>
              navigate
            </span>
            <span className="flex items-center gap-1">
              <kbd className="rounded border border-border/60 bg-muted px-1 py-0.5 font-mono">↵</kbd>
              open
            </span>
            <span className="flex items-center gap-1">
              <kbd className="rounded border border-border/60 bg-muted px-1 py-0.5 font-mono">esc</kbd>
              close
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
