"use client";

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const tooltipStyle = {
  backgroundColor: "oklch(0.17 0.025 280 / 0.95)",
  border: "1px solid oklch(1 0 0 / 0.1)",
  borderRadius: "0.5rem",
  fontSize: "12px",
  color: "oklch(0.97 0.01 280)",
  backdropFilter: "blur(8px)",
};

export function RevenueChart({ data }: { data: { name: string; revenue: number; mrr: number }[] }) {
  return (
    <Card className="border-border/60 bg-card/40 backdrop-blur">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">Revenue overview</CardTitle>
        <div className="flex items-center gap-3 text-xs">
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-[oklch(0.65_0.24_285)]" />
            Revenue
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-[oklch(0.7_0.2_330)]" />
            MRR
          </span>
        </div>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={260}>
          <AreaChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
            <defs>
              <linearGradient id="rev" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="oklch(0.65 0.24 285)" stopOpacity={0.45} />
                <stop offset="100%" stopColor="oklch(0.65 0.24 285)" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="mrr" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="oklch(0.7 0.2 330)" stopOpacity={0.35} />
                <stop offset="100%" stopColor="oklch(0.7 0.2 330)" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="oklch(1 0 0 / 0.06)" vertical={false} />
            <XAxis
              dataKey="name"
              stroke="oklch(0.68 0.02 280)"
              fontSize={11}
              tickLine={false}
              axisLine={false}
            />
            <YAxis
              stroke="oklch(0.68 0.02 280)"
              fontSize={11}
              tickLine={false}
              axisLine={false}
              tickFormatter={(v) => `$${v / 1000}k`}
            />
            <Tooltip
              contentStyle={tooltipStyle}
              formatter={(v: number) => [`$${v.toLocaleString()}`, ""]}
            />
            <Area
              type="monotone"
              dataKey="revenue"
              stroke="oklch(0.65 0.24 285)"
              strokeWidth={2.5}
              fill="url(#rev)"
            />
            <Area
              type="monotone"
              dataKey="mrr"
              stroke="oklch(0.7 0.2 330)"
              strokeWidth={2.5}
              fill="url(#mrr)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}

export function UsageChart({ data }: { data: { name: string; calls: number }[] }) {
  return (
    <Card className="border-border/60 bg-card/40 backdrop-blur">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium">API usage (last 7 days)</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={260}>
          <BarChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
            <defs>
              <linearGradient id="bar" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="oklch(0.7 0.2 330)" />
                <stop offset="100%" stopColor="oklch(0.55 0.24 285)" />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="oklch(1 0 0 / 0.06)" vertical={false} />
            <XAxis
              dataKey="name"
              stroke="oklch(0.68 0.02 280)"
              fontSize={11}
              tickLine={false}
              axisLine={false}
            />
            <YAxis
              stroke="oklch(0.68 0.02 280)"
              fontSize={11}
              tickLine={false}
              axisLine={false}
              tickFormatter={(v) => `${v / 1000}k`}
            />
            <Tooltip
              contentStyle={tooltipStyle}
              formatter={(v: number) => [`${v.toLocaleString()} calls`, ""]}
              cursor={{ fill: "oklch(1 0 0 / 0.04)" }}
            />
            <Bar dataKey="calls" fill="url(#bar)" radius={[6, 6, 0, 0]} maxBarSize={36} />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}

const PIE_COLORS = [
  "oklch(0.65 0.24 285)",
  "oklch(0.7 0.2 330)",
  "oklch(0.72 0.2 360)",
  "oklch(0.7 0.18 200)",
  "oklch(0.72 0.18 150)",
];

export function PlanDistributionChart({
  data,
}: {
  data: { name: string; value: number }[];
}) {
  return (
    <Card className="border-border/60 bg-card/40 backdrop-blur">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium">Plan distribution</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={260}>
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              innerRadius={62}
              outerRadius={92}
              paddingAngle={3}
              stroke="none"
            >
              {data.map((_, i) => (
                <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={tooltipStyle}
              formatter={(v: number, n: string) => [`${v} customers`, n]}
            />
          </PieChart>
        </ResponsiveContainer>
        <div className="mt-2 grid grid-cols-2 gap-2">
          {data.map((d, i) => (
            <div key={d.name} className="flex items-center gap-2 text-xs">
              <span
                className="h-2.5 w-2.5 rounded-sm"
                style={{ backgroundColor: PIE_COLORS[i % PIE_COLORS.length] }}
              />
              <span className="text-foreground/70">{d.name}</span>
              <span className="ml-auto font-medium">{d.value}</span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
