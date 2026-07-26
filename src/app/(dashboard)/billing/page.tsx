import * as React from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowUpRight,
  Calendar,
  Check,
  CreditCard,
  Crown,
  Download,
  HardDrive,
  Sparkles,
  TrendingUp,
  Users,
  Zap,
} from "lucide-react";
import { getCurrentUserWithSubscription } from "@/lib/auth/session";
import { PLANS } from "@/lib/constants";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { UsageBar } from "@/components/billing/usage-bar";
import { PlanCard } from "@/components/billing/plan-card";
import { BillingPortalButton } from "@/components/billing/billing-portal-button";
import { BillingSuccessToast } from "@/components/billing/success-toast";
import { CSVExportButton } from "@/components/dashboard/csv-export-button";

export const metadata = { title: "Billing — Nebula" };

// ────────────────────────────────────────────────────────────────────────────
// Mock data — would come from a real usage-rollup table + Stripe invoices API.
// ────────────────────────────────────────────────────────────────────────────

const STORAGE_LIMIT_GB: Record<string, number> = {
  free: 1,
  pro: 50,
  enterprise: -1, // unlimited
};

function usageForPlan(planId: string) {
  switch (planId) {
    case "pro":
      return {
        apiCalls: 284_000,
        storageGb: 8.4,
        seats: 4,
      };
    case "enterprise":
      return {
        apiCalls: 2_412_000,
        storageGb: 124.7,
        seats: 18,
      };
    case "free":
    default:
      return {
        apiCalls: 3_240,
        storageGb: 0.31,
        seats: 1,
      };
  }
}

const INVOICES = [
  {
    id: "INV-2025-0007",
    date: "2025-01-01",
    amount: 29.0,
    status: "Paid" as const,
    description: "Pro plan — monthly",
  },
  {
    id: "INV-2024-0012",
    date: "2024-12-01",
    amount: 29.0,
    status: "Paid" as const,
    description: "Pro plan — monthly",
  },
  {
    id: "INV-2024-0011",
    date: "2024-11-01",
    amount: 29.0,
    status: "Paid" as const,
    description: "Pro plan — monthly",
  },
  {
    id: "INV-2024-0010",
    date: "2024-10-01",
    amount: 29.0,
    status: "Paid" as const,
    description: "Pro plan — monthly",
  },
  {
    id: "INV-2024-0009",
    date: "2024-09-01",
    amount: 29.0,
    status: "Refunded" as const,
    description: "Pro plan — monthly (refund: duplicate)",
  },
];

const PAYMENT_METHOD = {
  brand: "Visa",
  last4: "4242",
  expMonth: 12,
  expYear: 2027,
};

function formatCurrency(n: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
  }).format(n);
}

function formatDate(d: Date | string | null) {
  if (!d) return "—";
  const date = typeof d === "string" ? new Date(d) : d;
  return date.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function planAmount(planId: string): number {
  const p = PLANS.find((x) => x.id === planId);
  return p?.price ?? 0;
}

// ────────────────────────────────────────────────────────────────────────────

export default async function BillingPage() {
  const user = await getCurrentUserWithSubscription();
  if (!user) return null;

  const sub = user.subscription;
  const planId = sub?.plan ?? "free";
  const currentPlan = PLANS.find((p) => p.id === planId) ?? PLANS[0];
  const status = sub?.status ?? "active";
  const cancelAtPeriodEnd = sub?.cancelAtPeriodEnd ?? false;
  const periodStart = sub?.currentPeriodStart ?? null;
  const periodEnd = sub?.currentPeriodEnd ?? null;

  const usage = usageForPlan(planId);
  const storageLimit = STORAGE_LIMIT_GB[planId] ?? 1;
  const mrr = planAmount(planId);

  return (
    <div className="mx-auto w-full max-w-6xl space-y-8">
      <BillingSuccessToast />

      {/* ── Header ─────────────────────────────────────────── */}
      <div className="flex flex-col gap-1">
        <div className="flex items-center gap-2">
          <h1 className="text-2xl font-bold tracking-tight">Billing</h1>
          {cancelAtPeriodEnd && (
            <Badge
              variant="outline"
              className="border-amber-500/40 bg-amber-500/10 text-amber-300"
            >
              <AlertTriangle className="size-3" />
              Pending cancellation
            </Badge>
          )}
        </div>
        <p className="text-sm text-muted-foreground">
          Manage your subscription, usage, and payment methods.
        </p>
      </div>

      {/* ── Current plan banner ────────────────────────────── */}
      <section className="relative overflow-hidden rounded-2xl border border-border/60 bg-brand-gradient-soft p-6 sm:p-8">
        <div
          className="pointer-events-none absolute inset-0 dot-bg opacity-40"
          aria-hidden
        />
        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              {planId !== "free" && (
                <span className="flex size-9 items-center justify-center rounded-xl bg-brand-gradient text-white shadow-lg shadow-primary/30">
                  <Crown className="size-5" />
                </span>
              )}
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-xl font-semibold tracking-tight">
                    {currentPlan.name} plan
                  </h2>
                  <Badge
                    variant="secondary"
                    className={
                      status === "active"
                        ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/30"
                        : ""
                    }
                  >
                    <span
                      className={
                        status === "active"
                          ? "size-1.5 rounded-full bg-emerald-400"
                          : "size-1.5 rounded-full bg-amber-400"
                      }
                    />
                    <span className="capitalize">{status}</span>
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground">
                  {currentPlan.description}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
              <div className="flex items-center gap-2">
                <span className="text-muted-foreground">MRR</span>
                <span className="font-semibold text-foreground">
                  {mrr > 0 ? `${formatCurrency(mrr)}/mo` : "Free"}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="size-3.5 text-muted-foreground" />
                <span className="text-muted-foreground">
                  {cancelAtPeriodEnd ? "Cancels" : "Renews"}
                </span>
                <span className="font-medium text-foreground">
                  {formatDate(periodEnd)}
                </span>
              </div>
              {periodStart && (
                <div className="flex items-center gap-2 text-muted-foreground">
                  <span>Period:</span>
                  <span className="font-medium text-foreground">
                    {formatDate(periodStart)} → {formatDate(periodEnd)}
                  </span>
                </div>
              )}
            </div>

            {cancelAtPeriodEnd && (
              <div className="flex items-start gap-2.5 rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-sm max-w-xl">
                <AlertTriangle className="size-4 shrink-0 text-amber-400 mt-0.5" />
                <span className="text-amber-100/90 leading-relaxed">
                  Your subscription is set to cancel on{" "}
                  <strong>{formatDate(periodEnd)}</strong>. You&apos;ll keep
                  access until then.
                </span>
              </div>
            )}
          </div>

          <div className="flex flex-col gap-2 sm:flex-row lg:flex-col lg:items-stretch">
            {planId === "free" ? (
              <Button asChild className="bg-brand-gradient text-white hover:opacity-90 shadow-md shadow-primary/20">
                <Link href="#plans">
                  <Sparkles className="size-4" />
                  Upgrade plan
                </Link>
              </Button>
            ) : (
              <Button
                asChild
                variant="outline"
                className="border-border/60 bg-background/40 backdrop-blur"
              >
                <Link href="#plans">
                  <TrendingUp className="size-4" />
                  Compare plans
                </Link>
              </Button>
            )}
            <BillingPortalButton
              plan={planId}
              status={status}
              cancelAtPeriodEnd={cancelAtPeriodEnd}
              periodEnd={periodEnd?.toISOString() ?? null}
            />
          </div>
        </div>
      </section>

      {/* ── Usage section ──────────────────────────────────── */}
      <Card className="bg-card/40 backdrop-blur border-border/60">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <span className="flex size-7 items-center justify-center rounded-lg bg-primary/15 text-primary">
              <TrendingUp className="size-4" />
            </span>
            Usage this period
          </CardTitle>
          <CardDescription>
            Usage resets on {formatDate(periodEnd)}.
            {planId === "free" && " Upgrade to lift limits."}
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <UsageBar
            label="API calls"
            icon={<Zap className="size-4 text-primary" />}
            used={usage.apiCalls}
            limit={currentPlan.limits.apiRequests}
          />
          <UsageBar
            label="Storage"
            icon={<HardDrive className="size-4 text-primary" />}
            used={usage.storageGb}
            limit={storageLimit}
            unit=" GB"
            format={(n) =>
              n >= 1000
                ? `${(n / 1000).toFixed(1)} TB`
                : n >= 1
                ? `${n.toFixed(1)} GB`
                : `${Math.round(n * 1024)} MB`
            }
          />
          <UsageBar
            label="Team seats"
            icon={<Users className="size-4 text-primary" />}
            used={usage.seats}
            limit={currentPlan.limits.seats}
            format={(n) => n.toLocaleString()}
          />
        </CardContent>
      </Card>

      {/* ── Plans grid ─────────────────────────────────────── */}
      <section id="plans" className="scroll-mt-8 space-y-4">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold tracking-tight">
              Available plans
            </h2>
            <p className="text-sm text-muted-foreground">
              Switch plans anytime — proration is handled automatically.
            </p>
          </div>
          <Badge variant="outline" className="w-fit gap-1.5">
            <Check className="size-3 text-emerald-400" />
            No long-term contracts
          </Badge>
        </div>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {PLANS.map((p) => (
            <PlanCard
              key={p.id}
              plan={p}
              current={p.id === planId}
              currentPlanId={planId}
            />
          ))}
        </div>
      </section>

      {/* ── Payment method + Billing history ───────────────── */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Payment method */}
        <Card className="bg-card/40 backdrop-blur border-border/60 lg:col-span-1">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <span className="flex size-7 items-center justify-center rounded-lg bg-primary/15 text-primary">
                <CreditCard className="size-4" />
              </span>
              Payment method
            </CardTitle>
            <CardDescription>Default card used for renewals.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="relative overflow-hidden rounded-xl border bg-gradient-to-br from-muted/60 to-muted/20 p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-8 w-12 items-center justify-center rounded-md bg-foreground/90 text-background text-[10px] font-bold tracking-tight">
                    VISA
                  </div>
                  <div>
                    <p className="text-sm font-medium">
                      {PAYMENT_METHOD.brand} ending {PAYMENT_METHOD.last4}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Expires{" "}
                      {String(PAYMENT_METHOD.expMonth).padStart(2, "0")}/
                      {String(PAYMENT_METHOD.expYear).slice(-2)}
                    </p>
                  </div>
                </div>
                <Badge variant="secondary" className="gap-1">
                  <Check className="size-3 text-emerald-400" />
                  Default
                </Badge>
              </div>
              <div
                className="pointer-events-none absolute -right-8 -top-8 size-32 rounded-full bg-brand-gradient opacity-10 blur-2xl"
                aria-hidden
              />
            </div>
            <BillingPortalButton
              plan={planId}
              status={status}
              cancelAtPeriodEnd={cancelAtPeriodEnd}
              periodEnd={periodEnd?.toISOString() ?? null}
              variant="outline"
              className="w-full border-border/60"
              label="Update payment method"
              icon="credit-card"
            />
            <p className="text-xs text-muted-foreground">
              Payment method updates are mocked in demo mode. Wire up Stripe
              Elements for production.
            </p>
          </CardContent>
        </Card>

        {/* Billing history */}
        <Card className="bg-card/40 backdrop-blur border-border/60 lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between space-y-0">
            <div>
              <CardTitle className="flex items-center gap-2 text-base">
                <span className="flex size-7 items-center justify-center rounded-lg bg-primary/15 text-primary">
                  <Calendar className="size-4" />
                </span>
                Billing history
              </CardTitle>
              <CardDescription className="mt-1">
                Download invoices for your records.
              </CardDescription>
            </div>
            <CSVExportButton
              rows={INVOICES.map((inv) => ({
                invoice: inv.id,
                date: inv.date,
                description: inv.description,
                amount: inv.amount.toFixed(2),
                status: inv.status,
              }))}
              filename={`nebula-invoices-${new Date().toISOString().slice(0, 10)}.csv`}
              columns={[
                { key: "invoice", label: "Invoice" },
                { key: "date", label: "Date" },
                { key: "description", label: "Description" },
                { key: "amount", label: "Amount (USD)" },
                { key: "status", label: "Status" },
              ]}
            />
          </CardHeader>
          <CardContent className="px-0 sm:px-6">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="border-border/60 hover:bg-transparent">
                    <TableHead className="pl-4 sm:pl-0">Invoice</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead className="text-right">Amount</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right pr-4 sm:pr-0">
                      <span className="sr-only">Download</span>
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {INVOICES.map((inv) => (
                    <TableRow
                      key={inv.id}
                      className="border-border/40"
                    >
                      <TableCell className="pl-4 sm:pl-0 font-mono text-xs">
                        {inv.id}
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {formatDate(inv.date)}
                      </TableCell>
                      <TableCell className="text-muted-foreground max-w-[180px] truncate">
                        {inv.description}
                      </TableCell>
                      <TableCell className="text-right font-medium tabular-nums">
                        {formatCurrency(inv.amount)}
                      </TableCell>
                      <TableCell>
                        {inv.status === "Paid" ? (
                          <Badge
                            variant="outline"
                            className="bg-emerald-500/15 text-emerald-300 border-emerald-500/30 gap-1"
                          >
                            <Check className="size-3" />
                            Paid
                          </Badge>
                        ) : (
                          <Badge
                            variant="outline"
                            className="bg-amber-500/15 text-amber-300 border-amber-500/30 gap-1"
                          >
                            <ArrowUpRight className="size-3" />
                            Refunded
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell className="text-right pr-4 sm:pr-0">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="size-8 text-muted-foreground hover:text-foreground"
                          aria-label={`Download invoice ${inv.id}`}
                        >
                          <Download className="size-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* ── Demo mode notice ───────────────────────────────── */}
      <div className="flex items-start gap-3 rounded-xl border border-border/60 bg-muted/30 p-4 text-sm">
        <div className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-primary/15 text-primary">
          <Sparkles className="size-4" />
        </div>
        <div className="space-y-1">
          <p className="font-medium">Demo billing mode</p>
          <p className="text-muted-foreground leading-relaxed">
            This boilerplate ships with fully-implemented Stripe Checkout,
            customer portal, and webhook handling. In demo mode, all billing
            actions update a local subscription record and toast success — no
            real charges. Add your{" "}
            <code className="rounded bg-muted px-1.5 py-0.5 text-xs font-mono">
              STRIPE_SECRET_KEY
            </code>{" "}
            to enable live payments.
          </p>
        </div>
      </div>
    </div>
  );
}
