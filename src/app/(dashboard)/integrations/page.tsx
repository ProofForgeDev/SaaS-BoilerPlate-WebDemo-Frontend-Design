"use client";

import { useState } from "react";
import {
  Search,
  Check,
  Plus,
  ExternalLink,
  type LucideIcon,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

type Integration = {
  id: string;
  name: string;
  description: string;
  category: string;
  icon: string;
  color: string;
  installed: boolean;
  popular?: boolean;
};

const INTEGRATIONS: Integration[] = [
  {
    id: "stripe",
    name: "Stripe",
    description: "Accept payments, manage subscriptions, and sync billing events automatically.",
    category: "Payments",
    icon: "💳",
    color: "oklch(0.6 0.18 200)",
    installed: true,
    popular: true,
  },
  {
    id: "resend",
    name: "Resend",
    description: "Send transactional emails with beautiful React templates and delivery analytics.",
    category: "Email",
    icon: "✉️",
    color: "oklch(0.65 0.2 0)",
    installed: true,
    popular: true,
  },
  {
    id: "slack",
    name: "Slack",
    description: "Get real-time notifications in your team channels for activity and alerts.",
    category: "Communication",
    icon: "💬",
    color: "oklch(0.55 0.2 270)",
    installed: false,
    popular: true,
  },
  {
    id: "github",
    name: "GitHub",
    description: "Sync commits, PRs, and deployments. Auto-create issues from errors.",
    category: "Developer",
    icon: "🐙",
    color: "oklch(0.3 0.02 280)",
    installed: false,
    popular: true,
  },
  {
    id: "vercel",
    name: "Vercel",
    description: "Deploy with one click. Preview deployments for every pull request.",
    category: "Hosting",
    icon: "▲",
    color: "oklch(0.3 0 0)",
    installed: false,
  },
  {
    id: "linear",
    name: "Linear",
    description: "Two-way sync between projects and issues. Auto-create tickets from feedback.",
    category: "Project Management",
    icon: "📐",
    color: "oklch(0.65 0.2 300)",
    installed: false,
  },
  {
    id: "datadog",
    name: "Datadog",
    description: "Monitor infrastructure, APM, and custom metrics from your Nebula apps.",
    category: "Monitoring",
    icon: "📊",
    color: "oklch(0.6 0.24 30)",
    installed: false,
  },
  {
    id: "sentry",
    name: "Sentry",
    description: "Real-time error tracking and performance monitoring for production.",
    category: "Monitoring",
    icon: "🛡️",
    color: "oklch(0.6 0.22 200)",
    installed: false,
    popular: true,
  },
  {
    id: "zapier",
    name: "Zapier",
    description: "Connect Nebula to 6,000+ apps. Automate workflows without code.",
    category: "Automation",
    icon: "⚡",
    color: "oklch(0.7 0.2 50)",
    installed: false,
  },
  {
    id: "webhook",
    name: "Webhooks",
    description: "Send real-time HTTP events to any endpoint. Signed and retryable.",
    category: "Developer",
    icon: "🔗",
    color: "oklch(0.6 0.2 160)",
    installed: false,
  },
  {
    id: "notion",
    name: "Notion",
    description: "Export activity logs and reports to your Notion workspace automatically.",
    category: "Productivity",
    icon: "📝",
    color: "oklch(0.3 0 0)",
    installed: false,
  },
  {
    id: "discord",
    name: "Discord",
    description: "Bot notifications for your community server. New signups, alerts, and more.",
    category: "Communication",
    icon: "🎮",
    color: "oklch(0.65 0.22 290)",
    installed: false,
  },
];

const CATEGORIES = ["All", "Payments", "Email", "Communication", "Developer", "Hosting", "Monitoring", "Automation", "Project Management", "Productivity"];

export default function IntegrationsPage() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [integrations, setIntegrations] = useState(INTEGRATIONS);

  const filtered = integrations.filter((i) => {
    if (category !== "All" && i.category !== category) return false;
    if (query) {
      const q = query.toLowerCase();
      return i.name.toLowerCase().includes(q) || i.description.toLowerCase().includes(q);
    }
    return true;
  });

  const installedCount = integrations.filter((i) => i.installed).length;

  const toggleInstall = (id: string) => {
    setIntegrations((prev) =>
      prev.map((i) => {
        if (i.id === id) {
          const newState = !i.installed;
          toast.success(newState ? `${i.name} connected.` : `${i.name} disconnected.`);
          return { ...i, installed: newState };
        }
        return i;
      })
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">
            Integrations
          </h1>
          <p className="text-sm text-foreground/55">
            Connect Nebula to your favorite tools and services.
          </p>
        </div>
        <Badge className="bg-brand-gradient-soft text-foreground">
          {installedCount} connected
        </Badge>
      </div>

      {/* Search + filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foreground/40" />
          <Input
            placeholder="Search integrations…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="pl-9"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              className={cn(
                "rounded-full px-2.5 py-1 text-xs font-medium transition-colors",
                category === c
                  ? "bg-brand-gradient-soft text-foreground"
                  : "text-foreground/55 hover:bg-accent"
              )}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {/* Installed section */}
      {installedCount > 0 && category === "All" && !query && (
        <div className="space-y-3">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-foreground/45">
            Connected
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.filter((i) => i.installed).map((integration) => (
              <IntegrationCard key={integration.id} integration={integration} onToggle={toggleInstall} />
            ))}
          </div>
        </div>
      )}

      {/* All integrations */}
      <div className="space-y-3">
        {category === "All" && !query && installedCount > 0 && (
          <h2 className="text-xs font-semibold uppercase tracking-wider text-foreground/45">
            Available
          </h2>
        )}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {(category === "All" && !query
            ? filtered.filter((i) => !i.installed)
            : filtered
          ).map((integration) => (
            <IntegrationCard key={integration.id} integration={integration} onToggle={toggleInstall} />
          ))}
        </div>
        {filtered.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="grid h-14 w-14 place-items-center rounded-2xl bg-brand-gradient-soft">
              <Search className="h-7 w-7 text-foreground/50" />
            </div>
            <h3 className="mt-4 text-base font-semibold">No integrations found</h3>
            <p className="mt-1 text-sm text-foreground/55">
              Try a different search term or category.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

function IntegrationCard({
  integration,
  onToggle,
}: {
  integration: Integration;
  onToggle: (id: string) => void;
}) {
  return (
    <Card className="group card-hover-lift relative overflow-hidden border-border/60 bg-card/40 backdrop-blur transition-all hover:border-border">
      {integration.popular && !integration.installed && (
        <span className="absolute right-3 top-3 rounded-full bg-brand-gradient px-2 py-0.5 text-[10px] font-semibold text-white">
          Popular
        </span>
      )}
      <CardHeader className="pb-3">
        <div className="flex items-center gap-3">
          <div
            className="grid h-11 w-11 shrink-0 place-items-center rounded-xl text-xl"
            style={{ backgroundColor: `${integration.color}20` }}
          >
            {integration.icon}
          </div>
          <div className="min-w-0">
            <CardTitle className="text-sm font-semibold">{integration.name}</CardTitle>
            <CardDescription className="text-[11px]">{integration.category}</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <p className="line-clamp-2 text-xs text-foreground/60">
          {integration.description}
        </p>
        <div className="flex items-center gap-2">
          {integration.installed ? (
            <>
              <Button
                size="sm"
                variant="outline"
                className="flex-1 border-emerald-500/30 bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 hover:text-emerald-400"
                disabled
              >
                <Check className="mr-1.5 h-3.5 w-3.5" /> Connected
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => onToggle(integration.id)}
                className="text-foreground/50 hover:text-destructive"
              >
                Disconnect
              </Button>
            </>
          ) : (
            <Button
              size="sm"
              className="flex-1 bg-brand-gradient text-white hover:opacity-90"
              onClick={() => onToggle(integration.id)}
            >
              <Plus className="mr-1.5 h-3.5 w-3.5" /> Connect
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
