"use client";

import * as React from "react";
import { CreditCard, Settings2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PortalDialog } from "./portal-dialog";

type PortalIcon = "settings" | "credit-card";

const ICONS: Record<PortalIcon, typeof Settings2> = {
  settings: Settings2,
  "credit-card": CreditCard,
};

interface BillingPortalButtonProps {
  plan: string;
  status: string;
  cancelAtPeriodEnd: boolean;
  periodEnd: string | null;
  variant?: "outline" | "secondary" | "ghost" | "default";
  size?: "default" | "sm" | "lg";
  className?: string;
  label?: string;
  icon?: PortalIcon;
}

export function BillingPortalButton({
  plan,
  status,
  cancelAtPeriodEnd,
  periodEnd,
  variant = "outline",
  size = "default",
  className,
  label = "Manage subscription",
  icon = "settings",
}: BillingPortalButtonProps) {
  const [open, setOpen] = React.useState(false);
  const Icon = ICONS[icon];

  async function handleOpen() {
    // Log portal_opened via the API (mirrors real Stripe portal session creation).
    try {
      await fetch("/api/stripe/portal", { method: "POST" });
    } catch {
      // non-fatal — open the dialog anyway
    }
    setOpen(true);
  }

  return (
    <>
      <Button
        variant={variant}
        size={size}
        className={className}
        onClick={handleOpen}
      >
        <Icon className="size-4" />
        {label}
      </Button>
      <PortalDialog
        open={open}
        onOpenChange={setOpen}
        plan={plan}
        status={status}
        cancelAtPeriodEnd={cancelAtPeriodEnd}
        periodEnd={periodEnd}
      />
    </>
  );
}
