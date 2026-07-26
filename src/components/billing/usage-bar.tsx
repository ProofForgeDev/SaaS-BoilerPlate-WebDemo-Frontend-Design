import * as React from "react";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

interface UsageBarProps {
  label: string;
  icon?: React.ReactNode;
  used: number;
  /** -1 means unlimited. */
  limit: number;
  unit?: string;
  format?: (n: number) => string;
  className?: string;
}

const defaultFormat = (n: number) =>
  n >= 1_000_000
    ? `${(n / 1_000_000).toFixed(1)}M`
    : n >= 1_000
    ? `${(n / 1_000).toFixed(1)}k`
    : n.toLocaleString();

export function UsageBar({
  label,
  icon,
  used,
  limit,
  unit = "",
  format = defaultFormat,
  className,
}: UsageBarProps) {
  const unlimited = limit < 0;
  const pct = unlimited
    ? // For unlimited plans, show a soft ~3% so the bar isn't empty.
      Math.min(100, Math.max(2, Math.round((used / 10_000_000) * 100)))
    : Math.min(100, Math.round((used / Math.max(1, limit)) * 100));

  const isWarning = !unlimited && pct >= 80;
  const isCritical = !unlimited && pct >= 95;

  return (
    <div className={cn("space-y-2", className)}>
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-sm font-medium">
          {icon}
          <span>{label}</span>
        </div>
        <div className="text-xs text-muted-foreground tabular-nums">
          {unlimited ? (
            <span>
              <span className="text-foreground font-medium">
                {format(used)}
              </span>{" "}
              used · <span className="text-gradient">Unlimited</span>
            </span>
          ) : (
            <span>
              <span className="text-foreground font-medium">
                {format(used)}
              </span>{" "}
              of {format(limit)}
              {unit}
            </span>
          )}
        </div>
      </div>
      <div className="relative h-2.5 w-full overflow-hidden rounded-full bg-muted/60">
        {/* shadcn Progress drives the underlying indicator (for a11y),
            and the brand-gradient overlay sits on top to colour it. */}
        <Progress
          value={pct}
          className="absolute inset-0 h-full bg-transparent"
          aria-hidden
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 overflow-hidden rounded-full"
        >
          <div
            className={cn(
              "h-full rounded-full transition-all duration-700 ease-out",
              isCritical
                ? "bg-gradient-to-r from-amber-500 to-red-500"
                : isWarning
                ? "bg-gradient-to-r from-amber-400 to-orange-500"
                : "bg-brand-gradient"
            )}
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>
      <div className="flex items-center justify-between text-xs">
        <span className="text-muted-foreground">
          {isCritical
            ? "Almost at limit"
            : isWarning
            ? "Approaching limit"
            : "On track"}
        </span>
        <span
          className={cn(
            "tabular-nums font-medium",
            isCritical
              ? "text-red-400"
              : isWarning
              ? "text-amber-400"
              : "text-muted-foreground"
          )}
        >
          {pct}%
        </span>
      </div>
    </div>
  );
}
