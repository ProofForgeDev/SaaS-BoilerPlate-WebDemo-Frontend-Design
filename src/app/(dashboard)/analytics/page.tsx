import { getCurrentUserWithSubscription } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { AnalyticsClient } from "@/components/dashboard/analytics-client";

export default async function AnalyticsPage() {
  const user = await getCurrentUserWithSubscription();
  if (!user) return null;

  const plan = user.subscription?.plan ?? "free";

  // Real data: counts from the DB
  const [projectCount, apiKeyCount, teamMemberCount, activityCount] = await Promise.all([
    db.project.count({ where: { userId: user.id } }),
    db.apiKey.count({ where: { userId: user.id, revokedAt: null } }),
    db.teamMember.count({ where: { user: { id: user.id } } }),
    db.activityLog.count({ where: { userId: user.id } }),
  ]);

  // Generate 12 months of mock revenue + user growth data
  const monthlyData = Array.from({ length: 12 }).map((_, i) => {
    const d = new Date();
    d.setMonth(d.getMonth() - (11 - i));
    const monthName = d.toLocaleDateString("en-US", { month: "short" });
    const baseRevenue = 8000 + i * 2200 + Math.sin(i / 2) * 1500;
    const baseUsers = 200 + i * 65 + Math.cos(i / 3) * 30;
    return {
      month: monthName,
      revenue: Math.round(baseRevenue + Math.random() * 800),
      users: Math.round(baseUsers + Math.random() * 25),
      churn: Number((1.5 + Math.sin(i / 2) * 0.8 + Math.random() * 0.5).toFixed(1)),
      expansion: Number((8 + Math.cos(i / 3) * 3 + Math.random() * 2).toFixed(1)),
    };
  });

  // Cohort retention data (8 cohorts x 6 months)
  const cohorts = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug"];
  const retentionData = cohorts.map((cohort, ci) => {
    const row: Record<string, number | string> = { cohort };
    for (let m = 0; m < 6; m++) {
      const base = 100 - m * (8 + ci * 0.5) - Math.random() * 5;
      row[`m${m}`] = Math.max(0, Math.round(base));
    }
    return row;
  });

  // Top endpoints (mock)
  const topEndpoints = [
    { endpoint: "GET /api/usage", calls: 184320, avgLatency: 42, errorRate: 0.02 },
    { endpoint: "GET /api/activity", calls: 142880, avgLatency: 58, errorRate: 0.05 },
    { endpoint: "GET /api/projects", calls: 98430, avgLatency: 35, errorRate: 0.01 },
    { endpoint: "POST /api/projects", calls: 42100, avgLatency: 120, errorRate: 0.15 },
    { endpoint: "GET /api/team", calls: 38720, avgLatency: 48, errorRate: 0.03 },
    { endpoint: "POST /api/api-keys", calls: 12480, avgLatency: 95, errorRate: 0.08 },
  ];

  // Geo distribution (mock)
  const geoData = [
    { region: "North America", users: 4280, pct: 48 },
    { region: "Europe", users: 2840, pct: 32 },
    { region: "Asia Pacific", users: 1280, pct: 14 },
    { region: "South America", users: 420, pct: 5 },
    { region: "Africa", users: 80, pct: 1 },
  ];

  return (
    <AnalyticsClient
      plan={plan}
      realStats={{
        projects: projectCount,
        apiKeys: apiKeyCount,
        teamMembers: teamMemberCount,
        activities: activityCount,
      }}
      monthlyData={monthlyData}
      retentionData={retentionData}
      topEndpoints={topEndpoints}
      geoData={geoData}
    />
  );
}
