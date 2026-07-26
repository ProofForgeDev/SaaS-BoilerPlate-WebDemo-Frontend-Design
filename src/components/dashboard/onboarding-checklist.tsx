"use client";

import { useState } from "react";
import Link from "next/link";
import { useLocalStorage } from "@/lib/hooks/use-local-storage";
import {
  Check,
  User,
  KeyRound,
  Users,
  CreditCard,
  ArrowRight,
  X,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type Step = {
  id: string;
  label: string;
  href: string;
  cta: string;
  icon: LucideIcon;
};

const STEPS: Step[] = [
  {
    id: "profile",
    label: "Complete your profile",
    href: "/settings",
    cta: "Set up",
    icon: User,
  },
  {
    id: "project",
    label: "Create your first project",
    href: "/projects",
    cta: "Create",
    icon: Sparkles,
  },
  {
    id: "apikey",
    label: "Generate an API key",
    href: "/developers",
    cta: "Generate",
    icon: KeyRound,
  },
  {
    id: "team",
    label: "Invite a team member",
    href: "/team",
    cta: "Invite",
    icon: Users,
  },
  {
    id: "billing",
    label: "Set up billing",
    href: "/billing",
    cta: "Configure",
    icon: CreditCard,
  },
];

export function OnboardingChecklist({
  userName,
  completedSteps = [],
}: {
  userName: string;
  completedSteps?: string[];
}) {
  const [dismissed, setDismissed] = useLocalStorage("nebula-onboarding-dismissed", false);
  const [manualChecks, setManualChecks] = useState<string[]>([]);

  if (dismissed) return null;

  // Merge server-known completed steps with locally checked ones
  const allCompleted = new Set([...completedSteps, ...manualChecks]);
  const completedCount = STEPS.filter((s) => allCompleted.has(s.id)).length;
  const progress = Math.round((completedCount / STEPS.length) * 100);
  const allDone = completedCount === STEPS.length;

  const toggleStep = (id: string) => {
    setManualChecks((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]
    );
  };

  return (
    <Card className="relative overflow-hidden border-border/60 bg-card/40 backdrop-blur">
      <div className="absolute inset-0 -z-10 bg-brand-gradient-soft opacity-40" />
      <CardContent className="p-5">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-brand-gradient text-white">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-sm font-semibold">
                {allDone ? "You're all set! 🎉" : `Welcome, ${userName}!`}
              </h2>
              <p className="text-xs text-foreground/55">
                {allDone
                  ? "You've completed all the setup steps."
                  : `${completedCount} of ${STEPS.length} steps completed`}
              </p>
            </div>
          </div>
          <button
            onClick={() => setDismissed(true)}
            aria-label="Dismiss"
            className="grid h-7 w-7 place-items-center rounded-md text-foreground/40 transition-colors hover:bg-accent hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Progress bar */}
        <div className="mt-4">
          <div className="h-1.5 overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-brand-gradient transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Steps */}
        <div className="mt-4 grid gap-1.5 sm:grid-cols-2 lg:grid-cols-5">
          {STEPS.map((step) => {
            const done = allCompleted.has(step.id);
            return (
              <div
                key={step.id}
                className={cn(
                  "group flex items-center gap-2.5 rounded-lg border px-3 py-2.5 transition-all",
                  done
                    ? "border-emerald-500/30 bg-emerald-500/5"
                    : "border-border/50 bg-background/30 hover:border-border"
                )}
              >
                <button
                  onClick={() => toggleStep(step.id)}
                  aria-label={done ? "Mark incomplete" : "Mark complete"}
                  className={cn(
                    "grid h-5 w-5 shrink-0 place-items-center rounded-full border transition-all",
                    done
                      ? "border-emerald-400 bg-emerald-400 text-white"
                      : "border-border/60 hover:border-foreground/40"
                  )}
                >
                  {done && <Check className="h-3 w-3" />}
                </button>
                <div className="min-w-0 flex-1">
                  <p
                    className={cn(
                      "truncate text-xs",
                      done ? "text-foreground/50 line-through" : "font-medium"
                    )}
                  >
                    {step.label}
                  </p>
                  {!done && (
                    <Link
                      href={step.href}
                      className="mt-0.5 inline-flex items-center gap-0.5 text-[11px] text-foreground/55 hover:text-foreground"
                    >
                      {step.cta} <ArrowRight className="h-2.5 w-2.5" />
                    </Link>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {allDone && (
          <div className="mt-4 flex items-center justify-between rounded-lg bg-emerald-500/10 px-4 py-2.5">
            <p className="text-sm text-emerald-400">
              Setup complete — you&apos;re ready to ship! 🚀
            </p>
            <Button variant="ghost" size="sm" onClick={() => setDismissed(true)}>
              Dismiss
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
