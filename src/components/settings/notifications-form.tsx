"use client";

import { useState } from "react";
import { Bell, Mail, ShieldAlert, Sparkles, Check } from "lucide-react";
import { toast } from "sonner";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

type NotificationKey = "product" | "billing" | "security";

const ITEMS: Array<{
  key: NotificationKey;
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  default: boolean;
}> = [
  {
    key: "product",
    title: "Product updates",
    description: "New features, improvements, and changelog summaries.",
    icon: Sparkles,
    default: true,
  },
  {
    key: "billing",
    title: "Billing & invoices",
    description: "Receipts, plan changes, and renewal reminders.",
    icon: Mail,
    default: true,
  },
  {
    key: "security",
    title: "Security alerts",
    description: "Sign-ins from new devices, password changes, and key usage.",
    icon: ShieldAlert,
    default: true,
  },
];

export function NotificationsForm() {
  const [state, setState] = useState<Record<NotificationKey, boolean>>({
    product: true,
    billing: true,
    security: true,
  });
  const [savedKey, setSavedKey] = useState<NotificationKey | null>(null);

  function onToggle(key: NotificationKey, value: boolean) {
    setState((s) => ({ ...s, [key]: value }));
    // Cosmetic — just toast.
    const item = ITEMS.find((i) => i.key === key)!;
    toast.success(`${item.title} ${value ? "enabled" : "disabled"}`, {
      description: value
        ? "You'll receive these emails going forward."
        : "We'll stop sending these emails.",
    });
    setSavedKey(key);
    setTimeout(() => setSavedKey(null), 1500);
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 rounded-lg border border-border/60 bg-muted/30 px-3 py-2 text-xs text-foreground/60">
        <Bell className="h-3.5 w-3.5" />
        Notification preferences are stored locally for this demo.
      </div>

      <div className="divide-y divide-border/60 overflow-hidden rounded-xl border border-border/60">
        {ITEMS.map((item) => {
          const active = state[item.key];
          const justSaved = savedKey === item.key;
          return (
            <div
              key={item.key}
              className="flex items-center justify-between gap-4 px-4 py-3.5"
            >
              <div className="flex min-w-0 items-start gap-3">
                <div
                  className={cn(
                    "grid size-9 shrink-0 place-items-center rounded-lg transition-colors",
                    active
                      ? "bg-brand-gradient-soft text-foreground"
                      : "bg-muted text-foreground/40"
                  )}
                >
                  <item.icon className="h-4 w-4" />
                </div>
                <div className="min-w-0 space-y-0.5">
                  <Label
                    htmlFor={`switch-${item.key}`}
                    className="flex items-center gap-1.5 text-sm font-medium"
                  >
                    {item.title}
                    {justSaved && (
                      <Check className="h-3.5 w-3.5 text-emerald-400" />
                    )}
                  </Label>
                  <p className="text-xs text-foreground/55">
                    {item.description}
                  </p>
                </div>
              </div>
              <Switch
                id={`switch-${item.key}`}
                checked={active}
                onCheckedChange={(v) => onToggle(item.key, v)}
                aria-label={`Toggle ${item.title}`}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}
