import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Sparkles, Zap, Bug, Shield, Palette, Users, FolderKanban } from "lucide-react";
import { cn } from "@/lib/utils";
import { ChangelogSeenMarker } from "@/components/dashboard/changelog-seen-marker";

const VERSIONS = [
  {
    version: "2.5.0",
    date: "Jul 26, 2025",
    tag: "latest",
    title: "Appearance, keyboard shortcuts & help widget",
    icon: Palette,
    color: "oklch(0.65 0.24 285)",
    items: [
      { type: "feature", text: "Settings → Appearance tab with 8 accent color presets" },
      { type: "feature", text: "Keyboard shortcuts overlay (press ? to view)" },
      { type: "feature", text: "g + letter navigation (g d, g p, g t, etc.)" },
      { type: "feature", text: "Floating help/support widget with auto-responses" },
      { type: "feature", text: "CSV export for activity log + billing history" },
      { type: "feature", text: "Reduce motion + compact mode preferences" },
      { type: "fix", text: "Fixed Dialog controlled/uncontrolled warning" },
      { type: "fix", text: "Renamed middleware.ts → proxy.ts (deprecation fix)" },
    ],
  },
  {
    version: "2.4.0",
    date: "Jul 20, 2025",
    tag: null,
    title: "Projects, command palette & onboarding",
    icon: FolderKanban,
    color: "oklch(0.7 0.2 330)",
    items: [
      { type: "feature", text: "Projects feature with per-project detail pages" },
      { type: "feature", text: "Command palette (⌘K) with fuzzy search" },
      { type: "feature", text: "Onboarding checklist on dashboard" },
      { type: "feature", text: "Notifications dropdown wired to real activity log" },
      { type: "feature", text: "Loading skeletons for all dashboard pages" },
      { type: "feature", text: "Page transitions via Framer Motion" },
      { type: "improvement", text: "OpenAPI spec now includes /api/projects endpoints" },
    ],
  },
  {
    version: "2.3.0",
    date: "Jul 10, 2025",
    tag: null,
    title: "Team management & developer API",
    icon: Users,
    color: "oklch(0.72 0.18 150)",
    items: [
      { type: "feature", text: "Team management with invite + role management" },
      { type: "feature", text: "Developer API page with API keys + rate limiting" },
      { type: "feature", text: "OpenAPI 3.0.3 spec at /api/openapi" },
      { type: "feature", text: "Activity log page with filtering + search" },
      { type: "improvement", text: "Bearer token auth for public API routes" },
    ],
  },
  {
    version: "2.2.0",
    date: "Jun 28, 2025",
    tag: null,
    title: "Billing, settings & premium UI",
    icon: Zap,
    color: "oklch(0.75 0.18 80)",
    items: [
      { type: "feature", text: "Stripe billing (checkout, portal, cancel, webhooks)" },
      { type: "feature", text: "Settings page with 5 tabs (Profile, Security, API Keys, Notifications, Danger)" },
      { type: "feature", text: "Dark-mode-first glassmorphism design system" },
      { type: "feature", text: "Premium landing page with hero, pricing, testimonials" },
      { type: "security", text: "scrypt password hashing + API key hashing" },
    ],
  },
  {
    version: "2.0.0",
    date: "Jun 1, 2025",
    tag: null,
    title: "Initial public release",
    icon: Sparkles,
    color: "oklch(0.7 0.18 200)",
    items: [
      { type: "feature", text: "NextAuth v4 with email/password + Google OAuth" },
      { type: "feature", text: "Email verification + password reset flows" },
      { type: "feature", text: "Protected route middleware" },
      { type: "feature", text: "Prisma schema (User, Subscription, Team, ApiKey, ActivityLog)" },
      { type: "feature", text: "Docker + docker-compose + GitHub Actions CI/CD" },
    ],
  },
];

const TYPE_STYLES: Record<string, { label: string; className: string }> = {
  feature: { label: "New", className: "bg-emerald-500/15 text-emerald-400" },
  improvement: { label: "Improved", className: "bg-blue-500/15 text-blue-400" },
  fix: { label: "Fixed", className: "bg-amber-500/15 text-amber-400" },
  security: { label: "Security", className: "bg-purple-500/15 text-purple-400" },
};

export default function ChangelogPage() {
  return (
    <div className="mx-auto w-full max-w-3xl space-y-6">
      <ChangelogSeenMarker />
      {/* Header */}
      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="flex items-center gap-2 text-xl font-semibold tracking-tight sm:text-2xl">
            <Sparkles className="h-5 w-5 text-foreground/60" />
            Changelog
          </h1>
          <p className="text-sm text-foreground/55">
            What&apos;s new in Nebula. Stay up to date with every release.
          </p>
        </div>
        <Badge className="bg-brand-gradient-soft text-foreground">
          v{VERSIONS[0].version} · current
        </Badge>
      </div>

      {/* Timeline */}
      <div className="relative">
        {/* Vertical line */}
        <div className="absolute left-[19px] top-2 bottom-2 w-px bg-border/60 sm:left-[27px]" />

        <div className="space-y-8">
          {VERSIONS.map((v) => (
            <div key={v.version} className="relative pl-12 sm:pl-16">
              {/* Node */}
              <div
                className="absolute left-0 top-1 grid h-10 w-10 place-items-center rounded-xl border border-border/60 bg-card text-white shadow-lg sm:h-14 sm:w-14"
                style={{ backgroundColor: v.color }}
              >
                <v.icon className="h-5 w-5 sm:h-6 sm:w-6" />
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

      {/* Footer */}
      <Card className="border-border/60 bg-card/40 backdrop-blur">
        <CardContent className="flex items-center gap-3 p-5">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-brand-gradient-soft">
            <Zap className="h-5 w-5" />
          </div>
          <div className="flex-1">
            <p className="text-sm font-medium">Want to be notified about updates?</p>
            <p className="text-xs text-foreground/55">
              Star the repo or subscribe to our newsletter for release announcements.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
