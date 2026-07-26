import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getRequestUser, unauthorizedResponse } from "@/lib/auth/api-key";
import { rateLimitByApiKey, rateLimitByIp } from "@/lib/rate-limit";

/** GET /api/activity — last 50 activity log entries for the current user. */
export async function GET(req: Request) {
  const { user, apiKey } = await getRequestUser(req);
  if (!user) return unauthorizedResponse();

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "anon";
  const rl = apiKey
    ? rateLimitByApiKey(apiKey.id, user.plan)
    : rateLimitByIp(ip, user.plan);
  if (!rl.success) {
    return NextResponse.json(
      {
        error: "rate_limited",
        message: "Rate limit exceeded.",
        reset: Math.floor(rl.reset / 1000),
      },
      {
        status: 429,
        headers: {
          "X-RateLimit-Limit": String(rl.limit),
          "X-RateLimit-Remaining": "0",
          "X-RateLimit-Reset": String(Math.floor(rl.reset / 1000)),
          "Retry-After": String(Math.max(1, Math.ceil((rl.reset - Date.now()) / 1000))),
        },
      }
    );
  }

  const logs = await db.activityLog.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    take: 50,
    select: {
      id: true,
      action: true,
      target: true,
      metadata: true,
      ip: true,
      createdAt: true,
    },
  });

  const response = NextResponse.json({
    activities: logs.map((l) => ({
      id: l.id,
      action: l.action,
      target: l.target,
      metadata: l.metadata ? safeParse(l.metadata) : null,
      ip: l.ip,
      createdAt: l.createdAt,
    })),
    count: logs.length,
  });

  response.headers.set("X-RateLimit-Limit", String(rl.limit));
  response.headers.set("X-RateLimit-Remaining", String(rl.remaining));
  response.headers.set("X-RateLimit-Reset", String(Math.floor(rl.reset / 1000)));

  return response;
}

function safeParse(s: string) {
  try {
    return JSON.parse(s);
  } catch {
    return s;
  }
}
