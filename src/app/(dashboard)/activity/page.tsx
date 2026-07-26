import { getCurrentUserWithSubscription } from "@/lib/auth/session";
import { db } from "@/lib/db";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ActivityLogPageClient } from "@/components/dashboard/activity-log-client";
import { CSVExportButton } from "@/components/dashboard/csv-export-button";

const ACTION_META: Record<string, { icon: string; color: string; label: string }> = {
  "user.registered": { icon: "UserPlus", color: "oklch(0.7 0.18 200)", label: "User registered" },
  "user.updated_profile": { icon: "User", color: "oklch(0.65 0.24 285)", label: "Profile updated" },
  "user.changed_password": { icon: "KeyRound", color: "oklch(0.7 0.2 330)", label: "Password changed" },
  "user.revoked_sessions": { icon: "LogOut", color: "oklch(0.72 0.2 360)", label: "Sessions revoked" },
  "user.deleted_account": { icon: "Trash2", color: "oklch(0.6 0.2 22)", label: "Account deleted" },
  "billing.upgraded": { icon: "Crown", color: "oklch(0.7 0.18 80)", label: "Plan upgraded" },
  "billing.cancelled": { icon: "XCircle", color: "oklch(0.6 0.2 22)", label: "Subscription cancelled" },
  "billing.portal_opened": { icon: "CreditCard", color: "oklch(0.65 0.24 285)", label: "Portal opened" },
  "apikey.created": { icon: "KeyRound", color: "oklch(0.72 0.18 150)", label: "API key created" },
  "apikey.revoked": { icon: "Ban", color: "oklch(0.6 0.2 22)", label: "API key revoked" },
  "team.invited": { icon: "UserPlus", color: "oklch(0.7 0.2 330)", label: "Member invited" },
  "team.updated": { icon: "Users", color: "oklch(0.65 0.24 285)", label: "Team updated" },
  "team.role_changed": { icon: "Shield", color: "oklch(0.7 0.18 200)", label: "Role changed" },
  "team.member_removed": { icon: "UserMinus", color: "oklch(0.6 0.2 22)", label: "Member removed" },
  "stripe.webhook.customer.subscription.created": { icon: "Zap", color: "oklch(0.7 0.18 80)", label: "Stripe: subscription created" },
  "stripe.webhook.customer.subscription.updated": { icon: "Zap", color: "oklch(0.7 0.18 80)", label: "Stripe: subscription updated" },
  "stripe.webhook.customer.subscription.deleted": { icon: "Zap", color: "oklch(0.6 0.2 22)", label: "Stripe: subscription deleted" },
};

export default async function ActivityPage() {
  const user = await getCurrentUserWithSubscription();
  if (!user) return null;

  const activities = await db.activityLog.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayCount = activities.filter((a) => a.createdAt >= today).length;
  const last7 = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const weekCount = activities.filter((a) => a.createdAt >= last7).length;

  // group by day
  const grouped = activities.reduce<Record<string, typeof activities>>((acc, a) => {
    const key = a.createdAt.toDateString();
    (acc[key] ??= []).push(a);
    return acc;
  }, {});

  const serialized = activities.map((a) => ({
    id: a.id,
    action: a.action,
    target: a.target,
    metadata: a.metadata,
    ip: a.ip,
    createdAt: a.createdAt.toISOString(),
    meta: ACTION_META[a.action] ?? { icon: "Activity", color: "oklch(0.65 0.24 285)", label: a.action },
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">
            Activity log
          </h1>
          <p className="text-sm text-foreground/55">
            Every important action in your workspace, in chronological order.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="bg-card/40">
            {todayCount} today
          </Badge>
          <Badge variant="outline" className="bg-card/40">
            {weekCount} this week
          </Badge>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {[
          { label: "Total events", value: activities.length, color: "oklch(0.65 0.24 285)" },
          { label: "Today", value: todayCount, color: "oklch(0.7 0.2 330)" },
          { label: "This week", value: weekCount, color: "oklch(0.72 0.18 150)" },
        ].map((s) => (
          <Card key={s.label} className="border-border/60 bg-card/40 backdrop-blur">
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs uppercase tracking-wider text-foreground/55">
                  {s.label}
                </span>
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: s.color }}
                />
              </div>
              <div className="mt-2 text-2xl font-semibold">{s.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="border-border/60 bg-card/40 backdrop-blur">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
          <div>
            <CardTitle className="text-sm font-medium">Event timeline</CardTitle>
            <CardDescription className="text-xs">
              Showing the last 100 events
            </CardDescription>
          </div>
          <CSVExportButton
            rows={serialized.map((a) => ({
              date: new Date(a.createdAt).toISOString(),
              action: a.action,
              label: a.meta.label,
              target: a.target ?? "",
              ip: a.ip ?? "",
            }))}
            filename={`nebula-activity-${new Date().toISOString().slice(0, 10)}.csv`}
            columns={[
              { key: "date", label: "Date" },
              { key: "action", label: "Action" },
              { key: "label", label: "Description" },
              { key: "target", label: "Target" },
              { key: "ip", label: "IP Address" },
            ]}
          />
        </CardHeader>
        <CardContent>
          <ActivityLogPageClient activities={serialized} />
        </CardContent>
      </Card>
    </div>
  );
}
