import Link from "next/link";
import {
  DollarSign,
  Users,
  Activity as ActivityIcon,
  Zap,
  ArrowUpRight,
  TrendingUp,
} from "lucide-react";
import { StatCard } from "@/components/dashboard/stat-card";
import {
  RevenueChart,
  UsageChart,
  PlanDistributionChart,
} from "@/components/dashboard/charts";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { getCurrentUserWithSubscription } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { OnboardingChecklist } from "@/components/dashboard/onboarding-checklist";

const REVENUE_DATA = [
  { name: "Jan", revenue: 12400, mrr: 9800 },
  { name: "Feb", revenue: 15800, mrr: 11200 },
  { name: "Mar", revenue: 18200, mrr: 13900 },
  { name: "Apr", revenue: 22100, mrr: 16800 },
  { name: "May", revenue: 26400, mrr: 20100 },
  { name: "Jun", revenue: 31800, mrr: 24500 },
  { name: "Jul", revenue: 38200, mrr: 28900 },
  { name: "Aug", revenue: 44800, mrr: 33600 },
  { name: "Sep", revenue: 48200, mrr: 36200 },
];

const USAGE_DATA = [
  { name: "Mon", calls: 24000 },
  { name: "Tue", calls: 31000 },
  { name: "Wed", calls: 28000 },
  { name: "Thu", calls: 39000 },
  { name: "Fri", calls: 44000 },
  { name: "Sat", calls: 22000 },
  { name: "Sun", calls: 18000 },
];

const PLAN_DATA = [
  { name: "Free", value: 642 },
  { name: "Pro", value: 412 },
  { name: "Enterprise", value: 58 },
];

const ACTIVITY = [
  {
    user: "Maya Chen",
    initials: "MC",
    action: "upgraded to Pro",
    target: "Driftboard",
    time: "2m ago",
    color: "oklch(0.65 0.24 285)",
  },
  {
    user: "Tomás Rivera",
    initials: "TR",
    action: "created API key",
    target: "production-key",
    time: "18m ago",
    color: "oklch(0.7 0.2 330)",
  },
  {
    user: "Priya Nair",
    initials: "PN",
    action: "invited member",
    target: "alex@loopcrm.io",
    time: "1h ago",
    color: "oklch(0.72 0.2 360)",
  },
  {
    user: "Jonas Weber",
    initials: "JW",
    action: "reached 1M API calls",
    target: "Flowmetrics",
    time: "3h ago",
    color: "oklch(0.7 0.18 200)",
  },
  {
    user: "Aisha Bello",
    initials: "AB",
    action: "added custom domain",
    target: "app.aisha.dev",
    time: "5h ago",
    color: "oklch(0.72 0.18 150)",
  },
];

export default async function DashboardPage() {
  const user = await getCurrentUserWithSubscription();
  const plan = user?.subscription?.plan ?? "free";
  const firstName = user?.name?.split(" ")[0] ?? "there";

  // Determine completed onboarding steps from DB state
  const [apiKeysCount, projectsCount, teamMembersCount] = user
    ? await Promise.all([
        db.apiKey.count({ where: { userId: user.id, revokedAt: null } }),
        db.project.count({ where: { userId: user.id } }),
        db.teamMember.count({
          where: {
            user: { id: user.id },
            role: { not: "owner" },
          },
        }),
      ])
    : [0, 0, 0];

  const completedSteps: string[] = [];
  if (user?.name && user.name !== "Demo Founder") completedSteps.push("profile");
  if (projectsCount > 0) completedSteps.push("project");
  if (apiKeysCount > 0) completedSteps.push("apikey");
  if (teamMembersCount > 0) completedSteps.push("team");
  if (plan !== "free") completedSteps.push("billing");

  return (
    <div className="space-y-6">
      {/* Greeting */}
      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">
            Welcome back, {firstName} 👋
          </h1>
          <p className="text-sm text-foreground/55">
            Here&apos;s what&apos;s happening with your workspace today.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge className="bg-brand-gradient-soft text-foreground">
            {plan.toUpperCase()} plan
          </Badge>
          <Button asChild size="sm" variant="outline">
            <Link href="/developers">
              <Zap className="mr-1.5 h-3.5 w-3.5" /> View API
            </Link>
          </Button>
        </div>
      </div>

      {/* Onboarding checklist */}
      <OnboardingChecklist userName={firstName} completedSteps={completedSteps} />

      {/* Stat cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          stat={{
            label: "MRR",
            value: "$36,200",
            delta: 12.4,
            hint: "vs last month",
            icon: <DollarSign className="h-4 w-4 text-foreground/40" />,
            spark: [20, 24, 22, 28, 30, 34, 36],
          }}
        />
        <StatCard
          stat={{
            label: "Active users",
            value: "8,914",
            delta: 5.1,
            hint: "+438 new",
            icon: <Users className="h-4 w-4 text-foreground/40" />,
            spark: [60, 65, 70, 72, 78, 84, 89],
          }}
        />
        <StatCard
          stat={{
            label: "API calls",
            value: "2.4M",
            delta: 18.2,
            hint: "this month",
            icon: <ActivityIcon className="h-4 w-4 text-foreground/40" />,
            spark: [120, 180, 160, 220, 240, 280, 320],
          }}
        />
        <StatCard
          stat={{
            label: "Conversion",
            value: "4.8%",
            delta: -0.6,
            hint: "trial → paid",
            icon: <TrendingUp className="h-4 w-4 text-foreground/40" />,
            spark: [5.2, 5.0, 4.9, 4.8, 4.7, 4.8, 4.8],
          }}
        />
      </div>

      {/* Charts row */}
      <div className="grid gap-4 lg:grid-cols-7">
        <div className="lg:col-span-4">
          <RevenueChart data={REVENUE_DATA} />
        </div>
        <div className="lg:col-span-3">
          <PlanDistributionChart data={PLAN_DATA} />
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-7">
        <div className="lg:col-span-4">
          <UsageChart data={USAGE_DATA} />
        </div>

        {/* Activity feed */}
        <Card className="lg:col-span-3 border-border/60 bg-card/40 backdrop-blur">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
            <CardTitle className="text-sm font-medium">Recent activity</CardTitle>
            <Button asChild variant="ghost" size="sm" className="h-7 text-xs">
              <Link href="/activity">
                View all <ArrowUpRight className="ml-1 h-3 w-3" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent className="space-y-1">
            {ACTIVITY.map((a, i) => (
              <div
                key={i}
                className="flex items-center gap-3 rounded-lg px-2 py-2 transition-colors hover:bg-accent/40"
              >
                <div
                  className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-[11px] font-semibold text-white"
                  style={{ backgroundColor: a.color }}
                >
                  {a.initials}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm">
                    <span className="font-medium">{a.user}</span>{" "}
                    <span className="text-foreground/60">{a.action}</span>{" "}
                    <span className="font-medium">{a.target}</span>
                  </p>
                  <p className="text-xs text-foreground/45">{a.time}</p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Quick actions */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[
          {
            title: "Invite your team",
            desc: "Bring teammates in and assign roles.",
            cta: "Manage team",
            href: "/team",
          },
          {
            title: "Generate an API key",
            desc: "Start calling the Nebula API from your app.",
            cta: "Create key",
            href: "/developers",
          },
          {
            title: "Manage billing",
            desc: "Upgrade, switch plans, or download invoices.",
            cta: "Go to billing",
            href: "/billing",
          },
        ].map((q) => (
          <Card key={q.title} className="group border-border/60 bg-card/40 backdrop-blur transition-colors hover:bg-card/70">
            <CardContent className="p-5">
              <h3 className="text-sm font-semibold">{q.title}</h3>
              <p className="mt-1 text-xs text-foreground/55">{q.desc}</p>
              <Button asChild variant="ghost" size="sm" className="mt-3 -ml-2 h-7 text-xs text-foreground/70 group-hover:text-foreground">
                <Link href={q.href}>
                  {q.cta} <ArrowUpRight className="ml-1 h-3 w-3" />
                </Link>
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
