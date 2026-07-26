"use client";

import { Check, Circle } from "lucide-react";
import { cn } from "@/lib/utils";

type ChecklistItem = {
  id: string;
  label: string;
  done: boolean;
};

export function ProfileCompletionMeter({
  items,
}: {
  items: ChecklistItem[];
}) {
  const completed = items.filter((i) => i.done).length;
  const total = items.length;
  const pct = Math.round((completed / total) * 100);

  return (
    <div className="rounded-xl border border-border/60 bg-background/30 p-4">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium">Profile completion</p>
          <p className="text-xs text-foreground/55">
            {pct === 100
              ? "Your profile is complete! 🎉"
              : `${completed} of ${total} steps done`}
          </p>
        </div>
        <div className="relative grid h-12 w-12 place-items-center">
          <svg className="h-12 w-12 -rotate-90" viewBox="0 0 36 36">
            <circle
              cx="18"
              cy="18"
              r="15"
              fill="none"
              stroke="oklch(0.3 0.02 280)"
              strokeWidth="3"
            />
            <circle
              cx="18"
              cy="18"
              r="15"
              fill="none"
              stroke="url(#progressGrad)"
              strokeWidth="3"
              strokeLinecap="round"
              strokeDasharray={`${(pct / 100) * 94.2} 94.2`}
              className="transition-all duration-500"
            />
            <defs>
              <linearGradient id="progressGrad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="oklch(0.65 0.24 285)" />
                <stop offset="100%" stopColor="oklch(0.7 0.2 330)" />
              </linearGradient>
            </defs>
          </svg>
          <span className="absolute text-[11px] font-semibold">{pct}%</span>
        </div>
      </div>

      {/* Progress bar */}
      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-muted">
        <div
          className="h-full rounded-full bg-brand-gradient transition-all duration-500"
          style={{ width: `${pct}%` }}
        />
      </div>

      {/* Checklist */}
      <ul className="mt-3 space-y-1.5">
        {items.map((item) => (
          <li
            key={item.id}
            className="flex items-center gap-2 text-xs"
          >
            {item.done ? (
              <span className="grid h-4 w-4 place-items-center rounded-full bg-emerald-500/20 text-emerald-400">
                <Check className="h-2.5 w-2.5" />
              </span>
            ) : (
              <Circle className="h-4 w-4 text-foreground/30" />
            )}
            <span className={cn(item.done ? "text-foreground/50 line-through" : "text-foreground/75")}>
              {item.label}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
