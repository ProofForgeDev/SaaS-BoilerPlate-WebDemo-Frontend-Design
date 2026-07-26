import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth/session";

type SearchResult = {
  id: string;
  type: "project" | "activity" | "team" | "apikey" | "webhook" | "page";
  title: string;
  subtitle?: string;
  href: string;
  icon: string;
};

const PAGES: SearchResult[] = [
  { id: "p-dashboard", type: "page", title: "Overview", subtitle: "Dashboard home", href: "/dashboard", icon: "LayoutDashboard" },
  { id: "p-analytics", type: "page", title: "Analytics", subtitle: "Growth insights", href: "/analytics", icon: "BarChart3" },
  { id: "p-projects", type: "page", title: "Projects", subtitle: "Manage projects", href: "/projects", icon: "FolderKanban" },
  { id: "p-integrations", type: "page", title: "Integrations", subtitle: "Connect tools", href: "/integrations", icon: "Blocks" },
  { id: "p-activity", type: "page", title: "Activity Log", subtitle: "Audit trail", href: "/activity", icon: "Activity" },
  { id: "p-team", type: "page", title: "Team", subtitle: "Members & roles", href: "/team", icon: "Users" },
  { id: "p-billing", type: "page", title: "Billing", subtitle: "Plans & invoices", href: "/billing", icon: "CreditCard" },
  { id: "p-developers", type: "page", title: "API & Keys", subtitle: "Developer tools", href: "/developers", icon: "KeyRound" },
  { id: "p-changelog", type: "page", title: "Changelog", subtitle: "What's new", href: "/changelog", icon: "ScrollText" },
  { id: "p-settings", type: "page", title: "Settings", subtitle: "Account preferences", href: "/settings", icon: "Settings" },
];

export async function GET(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q")?.trim().toLowerCase() ?? "";

  if (!q || q.length < 1) {
    return NextResponse.json({ results: [] });
  }

  const results: SearchResult[] = [];

  // 1. Static pages
  for (const page of PAGES) {
    if (
      page.title.toLowerCase().includes(q) ||
      page.subtitle?.toLowerCase().includes(q) ||
      page.type.includes(q)
    ) {
      results.push(page);
    }
  }

  // 2. Projects
  const projects = await db.project.findMany({
    where: {
      userId: user.id,
      OR: [
        { name: { contains: q } },
        { slug: { contains: q } },
        { description: { contains: q } },
      ],
    },
    take: 5,
  });
  for (const p of projects) {
    results.push({
      id: `proj-${p.id}`,
      type: "project",
      title: p.name,
      subtitle: p.slug,
      href: `/projects/${p.slug}`,
      icon: "FolderKanban",
    });
  }

  // 3. API keys
  const apiKeys = await db.apiKey.findMany({
    where: {
      userId: user.id,
      revokedAt: null,
      name: { contains: q },
    },
    take: 5,
  });
  for (const k of apiKeys) {
    results.push({
      id: `key-${k.id}`,
      type: "apikey",
      title: k.name,
      subtitle: k.keyPrefix,
      href: "/developers",
      icon: "KeyRound",
    });
  }

  // 4. Team members (by email or name)
  const teamMembers = await db.teamMember.findMany({
    where: {
      team: { ownerId: user.id },
      user: {
        OR: [{ email: { contains: q } }, { name: { contains: q } }],
      },
    },
    include: { user: true },
    take: 5,
  });
  for (const m of teamMembers) {
    results.push({
      id: `member-${m.id}`,
      type: "team",
      title: m.user.name ?? m.user.email,
      subtitle: m.role,
      href: "/team",
      icon: "Users",
    });
  }

  // 5. Recent activity
  const activities = await db.activityLog.findMany({
    where: {
      userId: user.id,
      OR: [{ action: { contains: q } }, { target: { contains: q } }],
    },
    orderBy: { createdAt: "desc" },
    take: 5,
  });
  for (const a of activities) {
    results.push({
      id: `act-${a.id}`,
      type: "activity",
      title: a.target ?? a.action,
      subtitle: a.action,
      href: "/activity",
      icon: "Activity",
    });
  }

  // 6. Webhooks
  const webhooks = await db.webhook.findMany({
    where: {
      userId: user.id,
      url: { contains: q },
    },
    take: 3,
  });
  for (const w of webhooks) {
    results.push({
      id: `wh-${w.id}`,
      type: "webhook",
      title: w.url,
      subtitle: w.active ? "Active" : "Disabled",
      href: "/developers",
      icon: "Webhook",
    });
  }

  // Cap total results
  return NextResponse.json({ results: results.slice(0, 20) });
}
