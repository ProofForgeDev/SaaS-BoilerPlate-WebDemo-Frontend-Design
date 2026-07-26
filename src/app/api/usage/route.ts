import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { PLANS } from "@/lib/constants";
import { getRequestUser, unauthorizedResponse } from "@/lib/auth/api-key";
import { rateLimitByApiKey, rateLimitByIp } from "@/lib/rate-limit";

function rateLimitedResponse(reset: number, limit: number, remaining: number) {
  return NextResponse.json(
    {
      error: "rate_limited",
      message: `Rate limit exceeded. Try again in ${Math.max(1, Math.ceil((reset - Date.now()) / 1000))}s.`,
      limit,
      remaining,
      reset,
    },
    {
      status: 429,
      headers: {
        "X-RateLimit-Limit": String(limit),
        "X-RateLimit-Remaining": String(remaining),
        "X-RateLimit-Reset": String(Math.floor(reset / 1000)),
        "Retry-After": String(Math.max(1, Math.ceil((reset - Date.now()) / 1000))),
      },
    }
  );
}

/** GET /api/usage — current usage + plan limits for the requesting user.
 *  Optional ?projectId=<id> scopes the usage to a single project.
 */
export async function GET(req: Request) {
  const { user, apiKey } = await getRequestUser(req);
  if (!user) return unauthorizedResponse();

  // Rate limit (by API key when present, else by IP).
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "anon";
  const rl = apiKey
    ? rateLimitByApiKey(apiKey.id, user.plan)
    : rateLimitByIp(ip, user.plan);
  if (!rl.success) {
    return rateLimitedResponse(rl.reset, rl.limit, rl.remaining);
  }

  // Optional project scoping
  const { searchParams } = new URL(req.url);
  const projectId = searchParams.get("projectId");
  let project: { id: string; name: string; slug: string } | null = null;
  if (projectId) {
    project = await db.project.findFirst({
      where: { id: projectId, userId: user.id },
      select: { id: true, name: true, slug: true },
    });
    if (!project) {
      return NextResponse.json(
        { error: "Project not found or not owned by user." },
        { status: 404 }
      );
    }
  }

  // Look up the user's subscription so we can derive hard plan limits.
  const sub = await db.subscription.findUnique({ where: { userId: user.id } });
  const planId = sub?.plan ?? user.plan ?? "free";
  const plan = PLANS.find((p) => p.id === planId) ?? PLANS[0];

  // Mock usage numbers — in production these would aggregate UsageRecord.
  // When project-scoped, use a fraction of the account-wide usage.
  const projectFraction = project ? 0.42 : 1;
  const apiCallsUsed = Math.floor(plan.limits.apiRequests * 0.34 * projectFraction);
  const storageLimit = planId === "free" ? 1_000 : planId === "pro" ? 50_000 : 1_000_000;
  const storageUsed = Math.floor(storageLimit * 0.18 * projectFraction);

  const seatsUsed = await db.teamMember.count({
    where: { team: { ownerId: user.id } },
  });

  const response = NextResponse.json({
    plan: planId,
    ...(project ? { project: { id: project.id, name: project.name, slug: project.slug } } : {}),
    apiCalls: {
      used: apiCallsUsed,
      limit: plan.limits.apiRequests, // -1 means unlimited
      period: "month",
      remaining:
        plan.limits.apiRequests === -1
          ? -1
          : Math.max(0, plan.limits.apiRequests - apiCallsUsed),
    },
    storage: {
      used: storageUsed,
      limit: storageLimit,
      unit: "MB",
    },
    seats: {
      used: seatsUsed || 1,
      limit: plan.limits.seats === -1 ? null : plan.limits.seats,
    },
    rateLimit: {
      limit: rl.limit,
      remaining: rl.remaining,
      reset: Math.floor(rl.reset / 1000),
      window: "60s",
    },
  });

  response.headers.set("X-RateLimit-Limit", String(rl.limit));
  response.headers.set("X-RateLimit-Remaining", String(rl.remaining));
  response.headers.set("X-RateLimit-Reset", String(Math.floor(rl.reset / 1000)));

  return response;
}
