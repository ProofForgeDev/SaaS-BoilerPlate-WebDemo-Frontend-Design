"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Check, Crown, Loader2, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export type PlanInfo = {
  id: string;
  name: string;
  price: number;
  yearly: number;
  period: string;
  description: string;
  cta: string;
  highlight: boolean;
  stripePriceId: string | null;
  features: readonly string[];
  limits: { projects: number; apiRequests: number; seats: number };
};

interface PlanCardProps {
  plan: PlanInfo;
  current: boolean;
  currentPlanId: string;
}

const PLAN_ORDER = ["free", "pro", "enterprise"];

export function PlanCard({ plan, current, currentPlanId }: PlanCardProps) {
  const router = useRouter();
  const [loading, setLoading] = React.useState(false);

  const targetIdx = PLAN_ORDER.indexOf(plan.id);
  const currentIdx = PLAN_ORDER.indexOf(currentPlanId);
  const isUpgrade = targetIdx > currentIdx;
  const isDowngrade = targetIdx < currentIdx;

  const ctaLabel = current
    ? "Current plan"
    : isUpgrade
    ? plan.id === "enterprise"
      ? "Upgrade to Enterprise"
      : `Upgrade to ${plan.name}`
    : `Switch to ${plan.name}`;

  async function handleClick() {
    if (current || loading) return;
    setLoading(true);
    try {
      const res = await fetch("/api/stripe/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          priceId: plan.stripePriceId,
          plan: plan.id,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        url?: string;
        error?: string;
      };
      if (!res.ok || !data.ok) {
        throw new Error(data.error ?? "Checkout failed");
      }
      toast.success(
        isUpgrade
          ? `Welcome to ${plan.name}! 🎉`
          : `Switched to ${plan.name}.`,
        {
          description: isUpgrade
            ? "Your subscription is now active."
            : "Your plan has been updated.",
        }
      );
      if (data.url) {
        router.push(data.url);
      } else {
        router.refresh();
      }
    } catch (e) {
      toast.error(
        e instanceof Error ? e.message : "Something went wrong during checkout."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card
      className={cn(
        "relative flex flex-col gap-6 overflow-visible p-6 backdrop-blur transition-all duration-300",
        "bg-card/40 border-border/60",
        plan.highlight && "border-gradient glow-brand",
        current && "ring-1 ring-primary/40",
        !current && !plan.highlight && "hover:border-border"
      )}
    >
      {plan.highlight && (
        <div className="absolute -top-3 left-1/2 -translate-x-1/2">
          <Badge className="bg-brand-gradient border-transparent px-3 py-1 text-white shadow-lg shadow-primary/30">
            <Crown className="size-3" />
            Most popular
          </Badge>
        </div>
      )}

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold tracking-tight">{plan.name}</h3>
          {current && (
            <Badge variant="secondary" className="gap-1">
              <Check className="size-3" /> Current
            </Badge>
          )}
        </div>
        <p className="text-sm text-muted-foreground min-h-[2.5rem]">
          {plan.description}
        </p>
        <div className="flex items-baseline gap-1.5">
          <span className="text-4xl font-bold tracking-tight">
            ${plan.price}
          </span>
          <span className="text-sm text-muted-foreground">{plan.period}</span>
        </div>
        {plan.price > 0 && (
          <p className="text-xs text-muted-foreground">
            or ${plan.yearly}/year — save 2 months
          </p>
        )}
      </div>

      <Button
        onClick={handleClick}
        disabled={current || loading}
        variant={plan.highlight ? "default" : "outline"}
        className={cn(
          "w-full",
          plan.highlight &&
            !current &&
            "bg-brand-gradient text-white hover:opacity-90 shadow-md shadow-primary/20",
          isDowngrade &&
            !current &&
            "text-muted-foreground hover:text-foreground"
        )}
      >
        {loading ? (
          <Loader2 className="size-4 animate-spin" />
        ) : (
          !current &&
          plan.highlight &&
          !isDowngrade && <Zap className="size-4" />
        )}
        {loading ? "Processing…" : ctaLabel}
      </Button>

      <ul className="space-y-3 text-sm">
        {plan.features.map((f) => (
          <li key={f} className="flex items-start gap-2.5">
            <span className="mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full bg-primary/15">
              <Check className="size-3 text-primary" />
            </span>
            <span className="text-muted-foreground leading-relaxed">{f}</span>
          </li>
        ))}
      </ul>
    </Card>
  );
}
