import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth/session";

const ACTION_LABELS: Record<string, { title: string; descTemplate?: string }> = {
  "user.registered": { title: "Account created", descTemplate: "Welcome to Nebula!" },
  "user.updated_profile": { title: "Profile updated", descTemplate: "Your profile was updated." },
  "user.changed_password": { title: "Password changed", descTemplate: "Your password was updated." },
  "user.revoked_sessions": { title: "Sessions revoked", descTemplate: "All sessions were signed out." },
  "billing.upgraded": { title: "Plan upgraded", descTemplate: "You upgraded to {{target}}." },
  "billing.cancelled": { title: "Subscription cancelled", descTemplate: "Your subscription will end at period close." },
  "billing.portal_opened": { title: "Billing portal", descTemplate: "You opened the billing portal." },
  "apikey.created": { title: "API key created", descTemplate: "New key \"{{target}}\" was created." },
  "apikey.revoked": { title: "API key revoked", descTemplate: "Key \"{{target}}\" was revoked." },
  "team.invited": { title: "Team member invited", descTemplate: "Invited {{target}}." },
  "team.updated": { title: "Team updated", descTemplate: "Team name changed to {{target}}." },
  "team.role_changed": { title: "Role updated", descTemplate: "{{target}} role was changed." },
  "team.member_removed": { title: "Member removed", descTemplate: "{{target}} was removed from the team." },
  "project.created": { title: "Project created", descTemplate: "\"{{target}}\" is ready to go." },
  "project.updated": { title: "Project updated", descTemplate: "\"{{target}}\" was updated." },
  "project.deleted": { title: "Project deleted", descTemplate: "\"{{target}}\" was deleted." },
};

function timeAgo(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const s = Math.floor(diff / 1000);
  if (s < 60) return "just now";
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  if (d < 7) return `${d}d ago`;
  return new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const activities = await db.activityLog.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    take: 8,
  });

  const notifications = activities.map((a, i) => {
    const meta = ACTION_LABELS[a.action] ?? { title: a.action };
    const desc = meta.descTemplate
      ? meta.descTemplate.replace("{{target}}", a.target ?? "")
      : a.target ?? meta.title;
    return {
      id: a.id,
      title: meta.title,
      desc,
      time: timeAgo(a.createdAt.toISOString()),
      unread: i < 3, // mark the 3 most recent as "unread"
      type: a.action.startsWith("billing.")
        ? "billing"
        : a.action.startsWith("team.")
        ? "team"
        : a.action.startsWith("apikey.") || a.action.startsWith("project.")
        ? "api"
        : "system",
    };
  });

  const unreadCount = notifications.filter((n) => n.unread).length;

  return NextResponse.json({ notifications, unreadCount });
}
