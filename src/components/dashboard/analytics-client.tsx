"use client";

import { useState, useMemo } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  TrendingUp,
  Users,
  DollarSign,
  Activity,
  Globe,
  Zap,
  ArrowUpRight,
  ArrowDownRight,
  Download,
  type LucideIcon,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { exportToCSV } from "@/lib/csv";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

const tooltipStyle = {
  backgroundColor: "oklch(0.17 0.025 280 / 0.95)",
  border: "1px solid oklch(1 0 0 / 0.1)",
  borderRadius: "0.5rem",
  fontSize: "12px",
  color: "oklch(0.97 0.01 280)",
  backdropFilter: "blur(8px)",
};

type MonthlyDatum = {
  month: string;
  revenue: number;
  users: number;
  churn: number;
  expansion: number;
};

type RetentionRow = Record<string, number | string>;

type Endpoint = {
  endpoint: string;
  calls: number;
  avgLatency: number;
  errorRate: number;
};

type GeoDatum = {
  region: string;
  users: number;
  pct: number;
};

export function AnalyticsClient({
  plan,
  realStats,
  monthlyData,
  retentionData,
  topEndpoints,
  geoData,
}: {
  plan: string;
  realStats: { projects: number; apiKeys: number; teamMembers: number; activities: number };
  monthlyData: MonthlyDatum[];
  retentionData: RetentionRow[];
  topEndpoints: Endpoint[];
  geoData: GeoDatum[];
}) {
  const [range, setRange] = useState<"3m" | "6m" | "12m">("12m");

  const rangeMonths = range === "3m" ? 3 : range === "6m" ? 6 : 12;
  const rangedData = useMemo(
    () => monthlyData.slice(-rangeMonths),
    [monthlyData, rangeMonths]
  );

  const totalRevenue = rangedData.reduce((s, d) => s + d.revenue, 0);
  const totalUsers = rangedData[rangedData.length - 1].users;
  const prevUsers = rangedData[rangedData.length - 2]?.users ?? totalUsers;
  const userGrowth = (((totalUsers - prevUsers) / prevUsers) * 100).toFixed(1);
  const avgChurn = (rangedData.reduce((s, d) => s + d.churn, 0) / rangedData.length).toFixed(1);
  const avgExpansion = (rangedData.reduce((s, d) => s + d.expansion, 0) / rangedData.length).toFixed(1);

  const handleExport = () => {
    exportToCSV(
      rangedData.map((d) => ({
        month: d.month,
        revenue: d.revenue,
        users: d.users,
        churn: d.churn,
        expansion: d.expansion,
      })),
      `nebula-analytics-${range}-${new Date().toISOString().slice(0, 10)}.csv`,
      [
        { key: "month", label: "Month" },
        { key: "revenue", label: "Revenue (USD)" },
        { key: "users", label: "Users" },
        { key: "churn", label: "Churn (%)" },
        { key: "expansion", label: "Expansion (%)" },
      ]
    );
    toast.success(`Exported ${rangedData.length} months of analytics data.`);
  };

  const RANGE_OPTIONS: { id: "3m" | "6m" | "12m"; label: string }[] = [
    { id: "3m", label: "3M" },
    { id: "6m", label: "6M" },
    { id: "12m", label: "12M" },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">
            Analytics
          </h1>
          <p className="text-sm text-foreground/55">
            Deep insights into your product&apos;s growth and performance.
          </p>
        </div>
        <div className="flex items-center gap-2">
          {/* Date range selector */}
          <div className="flex items-center gap-0.5 rounded-lg border border-border/60 bg-background/40 p-0.5">
            {RANGE_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                onClick={() => setRange(opt.id)}
                className={cn(
                  "rounded-md px-2.5 py-1 text-xs font-medium transition-colors",
                  range === opt.id
                    ? "bg-brand-gradient-soft text-foreground"
                    : "text-foreground/55 hover:text-foreground"
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>
          <Button variant="outline" size="sm" onClick={handleExport}>
            <Download className="mr-1.5 h-3.5 w-3.5" /> Export
          </Button>
          <Badge className="bg-brand-gradient-soft text-foreground">
            {plan.toUpperCase()} · {realStats.projects} projects
          </Badge>
        </div>
      </div>

      {/* KPI cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KPICard
          icon={DollarSign}
          label="ARR (projected)"
          value={`$${(totalRevenue * 1.15 / 1000).toFixed(1)}k`}
          delta={15.2}
          color="oklch(0.65 0.24 285)"
        />
        <KPICard
          icon={Users}
          label="Total users"
          value={totalUsers.toLocaleString()}
          delta={Number(userGrowth)}
          color="oklch(0.7 0.2 330)"
        />
        <KPICard
          icon={TrendingUp}
          label="Avg expansion"
          value={`${avgExpansion}%`}
          delta={2.4}
          color="oklch(0.72 0.18 150)"
        />
        <KPICard
          icon={Activity}
          label="Avg churn"
          value={`${avgChurn}%`}
          delta={-0.8}
          color="oklch(0.7 0.2 22)"
        />
      </div>

      {/* Revenue + Users chart */}
      <Card className="border-border/60 bg-card/40 backdrop-blur">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <div>
            <CardTitle className="text-sm font-medium">Revenue & user growth</CardTitle>
            <CardDescription className="text-xs">Last 12 months</CardDescription>
          </div>
          <div className="flex items-center gap-3 text-xs">
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[oklch(0.65 0.24 285)]" /> Revenue
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[oklch(0.7 0.2 330)]" /> Users
            </span>
          </div>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={rangedData} margin={{ top: 8, right: 8, left: -8, bottom: 0 }}>
              <defs>
                <linearGradient id="revArea2" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="oklch(0.65 0.24 285)" stopOpacity={0.4} />
                  <stop offset="100%" stopColor="oklch(0.65 0.24 285)" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="usersArea" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="oklch(0.7 0.2 330)" stopOpacity={0.35} />
                  <stop offset="100%" stopColor="oklch(0.7 0.2 330)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="oklch(1 0 0 / 0.06)" vertical={false} />
              <XAxis dataKey="month" stroke="oklch(0.68 0.02 280)" fontSize={11} tickLine={false} axisLine={false} />
              <YAxis yAxisId="left" stroke="oklch(0.68 0.02 280)" fontSize={11} tickLine={false} axisLine={false} tickFormatter={(v) => `$${v / 1000}k`} />
              <YAxis yAxisId="right" orientation="right" stroke="oklch(0.68 0.02 280)" fontSize={11} tickLine={false} axisLine={false} />
              <Tooltip contentStyle={tooltipStyle} />
              <Area yAxisId="left" type="monotone" dataKey="revenue" stroke="oklch(0.65 0.24 285)" strokeWidth={2.5} fill="url(#revArea2)" />
              <Area yAxisId="right" type="monotone" dataKey="users" stroke="oklch(0.7 0.2 330)" strokeWidth={2.5} fill="url(#usersArea)" />
            </AreaChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Churn vs Expansion + Retention heatmap */}
      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="border-border/60 bg-card/40 backdrop-blur">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Churn vs. expansion</CardTitle>
            <CardDescription className="text-xs">Monthly percentage rates</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={240}>
              <LineChart data={rangedData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="oklch(1 0 0 / 0.06)" vertical={false} />
                <XAxis dataKey="month" stroke="oklch(0.68 0.02 280)" fontSize={10} tickLine={false} axisLine={false} />
                <YAxis stroke="oklch(0.68 0.02 280)" fontSize={10} tickLine={false} axisLine={false} tickFormatter={(v) => `${v}%`} />
                <Tooltip contentStyle={tooltipStyle} formatter={(v: number) => [`${v}%`, ""]} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Line type="monotone" dataKey="expansion" stroke="oklch(0.72 0.18 150)" strokeWidth={2.5} dot={{ r: 3 }} name="Expansion" />
                <Line type="monotone" dataKey="churn" stroke="oklch(0.7 0.2 22)" strokeWidth={2.5} dot={{ r: 3 }} name="Churn" />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="border-border/60 bg-card/40 backdrop-blur">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Cohort retention</CardTitle>
            <CardDescription className="text-xs">% of users active by month since signup</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto scrollbar-thin">
              <table className="w-full text-xs">
                <thead>
                  <tr className="text-foreground/45">
                    <th className="px-2 py-1.5 text-left font-medium">Cohort</th>
                    {[0, 1, 2, 3, 4, 5].map((m) => (
                      <th key={m} className="px-2 py-1.5 text-center font-medium">M{m}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {retentionData.map((row) => (
                    <tr key={row.cohort as string} className="border-t border-border/40">
                      <td className="px-2 py-1.5 font-medium">{row.cohort as string}</td>
                      {[0, 1, 2, 3, 4, 5].map((m) => {
                        const val = row[`m${m}`] as number;
                        const opacity = val / 100;
                        return (
                          <td key={m} className="px-1.5 py-1">
                            <div
                              className="grid h-7 place-items-center rounded text-[10px] font-medium"
                              style={{
                                backgroundColor: `oklch(0.65 0.24 285 / ${opacity * 0.8})`,
                                color: opacity > 0.4 ? "white" : "oklch(0.7 0.02 280)",
                              }}
                            >
                              {val}%
                            </div>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Top endpoints + Geo distribution */}
      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="border-border/60 bg-card/40 backdrop-blur">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm font-medium">
              <Zap className="h-4 w-4" /> Top API endpoints
            </CardTitle>
            <CardDescription className="text-xs">By request volume (last 30 days)</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            {topEndpoints.map((ep, i) => (
              <div
                key={ep.endpoint}
                className="flex items-center gap-3 rounded-lg border border-border/50 bg-background/30 p-2.5"
              >
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-md bg-brand-gradient-soft text-xs font-semibold">
                  {i + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-mono text-xs font-medium">{ep.endpoint}</p>
                  <p className="text-[11px] text-foreground/45">
                    {ep.calls.toLocaleString()} calls · {ep.avgLatency}ms avg
                  </p>
                </div>
                <Badge
                  variant="outline"
                  className={cn(
                    "border-0 text-[10px]",
                    ep.errorRate < 0.05
                      ? "bg-emerald-500/15 text-emerald-400"
                      : ep.errorRate < 0.1
                      ? "bg-amber-500/15 text-amber-400"
                      : "bg-red-500/15 text-red-400"
                  )}
                >
                  {ep.errorRate < 0.05 ? "Healthy" : ep.errorRate < 0.1 ? "Watch" : "Alert"}
                </Badge>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="border-border/60 bg-card/40 backdrop-blur">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm font-medium">
              <Globe className="h-4 w-4" /> Geographic distribution
            </CardTitle>
            <CardDescription className="text-xs">Users by region</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {geoData.map((g) => (
              <div key={g.region} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium">{g.region}</span>
                  <span className="text-foreground/55">
                    {g.users.toLocaleString()} ({g.pct}%)
                  </span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full bg-brand-gradient transition-all"
                    style={{ width: `${g.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Real account stats */}
      <Card className="border-border/60 bg-card/40 backdrop-blur">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium">Your account at a glance</CardTitle>
          <CardDescription className="text-xs">Live data from your workspace</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {[
              { label: "Projects", value: realStats.projects, color: "oklch(0.65 0.24 285)" },
              { label: "API keys", value: realStats.apiKeys, color: "oklch(0.72 0.18 150)" },
              { label: "Team members", value: realStats.teamMembers, color: "oklch(0.7 0.2 330)" },
              { label: "Activity events", value: realStats.activities, color: "oklch(0.75 0.18 80)" },
            ].map((s) => (
              <div key={s.label} className="rounded-xl border border-border/50 bg-background/30 p-3">
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: s.color }} />
                  <span className="text-[11px] uppercase tracking-wider text-foreground/55">{s.label}</span>
                </div>
                <div className="mt-1.5 text-xl font-semibold">{s.value}</div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function KPICard({
  icon: Icon,
  label,
  value,
  delta,
  color,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  delta: number;
  color: string;
}) {
  const up = delta >= 0;
  return (
    <Card className="relative overflow-hidden border-border/60 bg-card/40 backdrop-blur">
      <div className="absolute right-0 top-0 h-20 w-20 rounded-full blur-2xl" style={{ backgroundColor: `${color}20` }} />
      <CardContent className="relative p-5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium uppercase tracking-wider text-foreground/55">{label}</span>
          <span className="grid h-8 w-8 place-items-center rounded-lg" style={{ backgroundColor: `${color}20`, color }}>
            <Icon className="h-4 w-4" />
          </span>
        </div>
        <div className="mt-2 text-2xl font-semibold tracking-tight">{value}</div>
        <div className="mt-1 flex items-center gap-1 text-xs">
          <span
            className={cn(
              "inline-flex items-center gap-0.5 rounded-md px-1.5 py-0.5 font-medium",
              up ? "bg-emerald-500/15 text-emerald-400" : "bg-red-500/15 text-red-400"
            )}
          >
            {up ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
            {Math.abs(delta)}%
          </span>
          <span className="text-foreground/45">vs last period</span>
        </div>
      </CardContent>
    </Card>
  );
}
