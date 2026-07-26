"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  AlertTriangle,
  Calendar,
  CreditCard,
  Loader2,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

interface PortalDialogProps {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  plan: string;
  status: string;
  cancelAtPeriodEnd: boolean;
  periodEnd: string | null;
}

export function PortalDialog({
  open,
  onOpenChange,
  plan,
  status,
  cancelAtPeriodEnd,
  periodEnd,
}: PortalDialogProps) {
  const router = useRouter();
  const [cancelling, setCancelling] = React.useState(false);
  const [yearly, setYearly] = React.useState(false);

  const periodEndStr = periodEnd
    ? new Date(periodEnd).toLocaleDateString(undefined, {
        year: "numeric",
        month: "short",
        day: "numeric",
      })
    : "—";

  async function handleCancel() {
    setCancelling(true);
    try {
      const res = await fetch("/api/stripe/cancel", { method: "POST" });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        throw new Error(data.error ?? "Failed to cancel subscription");
      }
      toast.success("Subscription scheduled to cancel", {
        description: `You'll keep access until ${periodEndStr}.`,
      });
      onOpenChange(false);
      router.refresh();
    } catch (e) {
      toast.error(
        e instanceof Error ? e.message : "Failed to cancel subscription."
      );
    } finally {
      setCancelling(false);
    }
  }

  function handleUpdatePayment() {
    toast.info("Payment method update is mocked in demo mode.", {
      description: "Wire up Stripe Elements in production.",
    });
  }

  function handleYearlyChange(v: boolean) {
    setYearly(v);
    if (v) {
      toast.success("Switched to yearly billing (mock).", {
        description: "You'd save 2 months per year.",
      });
    }
  }

  const isFree = plan === "free";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <span className="flex size-8 items-center justify-center rounded-lg bg-brand-gradient-soft text-primary">
              <CreditCard className="size-4" />
            </span>
            Manage subscription
          </DialogTitle>
          <DialogDescription>
            View and manage your plan, payment method, and billing cycle.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="rounded-lg border bg-muted/30 p-4 space-y-3">
            <Row label="Current plan">
              <Badge variant="secondary" className="capitalize">
                {plan}
              </Badge>
            </Row>
            <Row label="Status">
              <span className="text-sm capitalize flex items-center gap-1.5">
                <span
                  className={
                    status === "active"
                      ? "size-1.5 rounded-full bg-emerald-500"
                      : status === "trialing"
                      ? "size-1.5 rounded-full bg-amber-400"
                      : "size-1.5 rounded-full bg-muted-foreground"
                  }
                />
                {status}
              </span>
            </Row>
            <Row label={cancelAtPeriodEnd ? "Cancels on" : "Renews on"}>
              <span className="text-sm flex items-center gap-1.5">
                <Calendar className="size-3.5 text-muted-foreground" />
                {periodEndStr}
              </span>
            </Row>
          </div>

          {cancelAtPeriodEnd && (
            <div className="flex items-start gap-2.5 rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-sm">
              <AlertTriangle className="size-4 shrink-0 text-amber-400 mt-0.5" />
              <span className="text-amber-100/90 leading-relaxed">
                Your subscription will cancel on{" "}
                <strong>{periodEndStr}</strong>. You&apos;ll retain access
                until then, then downgrade to Free.
              </span>
            </div>
          )}

          <div className="flex items-center justify-between gap-3 rounded-lg border p-3">
            <div className="space-y-0.5">
              <p className="text-sm font-medium">Yearly billing</p>
              <p className="text-xs text-muted-foreground">
                Save 2 months — cosmetic in demo.
              </p>
            </div>
            <Switch
              checked={yearly}
              onCheckedChange={handleYearlyChange}
              aria-label="Toggle yearly billing"
            />
          </div>

          <Button
            variant="outline"
            className="w-full"
            onClick={handleUpdatePayment}
          >
            <CreditCard className="size-4" />
            Update payment method
          </Button>
        </div>

        <DialogFooter className="gap-2 sm:justify-between">
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button
                variant="ghost"
                className="text-destructive hover:text-destructive hover:bg-destructive/10"
                disabled={isFree || cancelAtPeriodEnd || cancelling}
              >
                <Trash2 className="size-4" />
                Cancel subscription
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Cancel subscription?</AlertDialogTitle>
                <AlertDialogDescription>
                  Your plan stays active until{" "}
                  <strong>{periodEndStr}</strong>, after which your account
                  downgrades to Free. You can re-subscribe any time before
                  then.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel disabled={cancelling}>
                  Keep plan
                </AlertDialogCancel>
                <AlertDialogAction
                  onClick={(e) => {
                    e.preventDefault();
                    handleCancel();
                  }}
                  disabled={cancelling}
                  className="bg-destructive text-white hover:bg-destructive/90"
                >
                  {cancelling && (
                    <Loader2 className="size-4 animate-spin" />
                  )}
                  {cancelling ? "Cancelling…" : "Cancel at period end"}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>

          <Button variant="secondary" onClick={() => onOpenChange(false)}>
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function Row({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-sm text-muted-foreground">{label}</span>
      {children}
    </div>
  );
}
