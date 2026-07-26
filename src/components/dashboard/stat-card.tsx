"use client";

import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";

type Stat = {
  label: string;
  value: string;
  delta: number;
  hint?: string;
  spark?: number[];
  icon?: React.ReactNode;
};

export function StatCard({ stat, className }: { stat: Stat; className?: string }) {
  const up = stat.delta >= 0;
  return (
    <Card className={cn("relative overflow-hidden border-border/60 bg-card/40 backdrop-blur", className)}>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <span className="text-xs font-medium uppercase tracking-wider text-foreground/55">
          {stat.label}
        </span>
        {stat.icon}
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-semibold tracking-tight">{stat.value}</div>
        <div className="mt-1 flex items-center gap-1.5 text-xs">
          <span
            className={cn(
              "inline-flex items-center gap-0.5 rounded-md px-1.5 py-0.5 font-medium",
              up ? "bg-emerald-500/15 text-emerald-400" : "bg-red-500/15 text-red-400"
            )}
          >
            {up ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
            {Math.abs(stat.delta)}%
          </span>
          <span className="text-foreground/45">{stat.hint ?? "vs last month"}</span>
        </div>
        {stat.spark && <Sparkline data={stat.spark} up={up} />}
      </CardContent>
    </Card>
  );
}

function Sparkline({ data, up }: { data: number[]; up: boolean }) {
  const w = 120;
  const h = 36;
  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min || 1;
  const step = w / (data.length - 1);
  const points = data
    .map((p, i) => `${i * step},${h - ((p - min) / range) * h}`)
    .join(" ");
  const color = up ? "oklch(0.72 0.19 150)" : "oklch(0.7 0.2 22)";
  const id = up ? "spark-up" : "spark-down";
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="mt-3 h-9 w-full" preserveAspectRatio="none">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.35" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <polygon points={`0,${h} ${points} ${w},${h}`} fill={`url(#${id})`} />
      <polyline
        points={points}
        fill="none"
        stroke={color}
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
