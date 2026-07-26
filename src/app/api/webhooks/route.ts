import { NextResponse } from "next/server";
import { z } from "zod";
import { randomBytes } from "crypto";
import { db } from "@/lib/db";
import { getCurrentUser, logActivity } from "@/lib/auth/session";

const WEBHOOK_EVENTS = [
  "project.created",
  "project.updated",
  "project.deleted",
  "apikey.created",
  "apikey.revoked",
  "team.invited",
  "team.member_removed",
  "billing.upgraded",
  "billing.cancelled",
  "user.updated_profile",
];

const createSchema = z.object({
  url: z.string().url("Must be a valid URL"),
  events: z.array(z.string()).min(1, "Select at least one event"),
});

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const webhooks = await db.webhook.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({
    webhooks: webhooks.map((w) => ({
      id: w.id,
      url: w.url,
      events: JSON.parse(w.events),
      active: w.active,
      lastFiredAt: w.lastFiredAt?.toISOString() ?? null,
      lastStatus: w.lastStatus,
      createdAt: w.createdAt.toISOString(),
    })),
    availableEvents: WEBHOOK_EVENTS,
  });
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 }
    );
  }

  const { url, events } = parsed.data;
  const secret = `whsec_${randomBytes(24).toString("hex")}`;

  const webhook = await db.webhook.create({
    data: {
      userId: user.id,
      url,
      events: JSON.stringify(events),
      secret,
    },
  });

  await logActivity({
    userId: user.id,
    action: "webhook.created",
    target: url,
    metadata: { id: webhook.id, events },
    ip: req.headers.get("x-forwarded-for") ?? undefined,
  });

  return NextResponse.json({
    webhook: {
      id: webhook.id,
      url: webhook.url,
      events: JSON.parse(webhook.events),
      secret: webhook.secret,
      active: webhook.active,
      createdAt: webhook.createdAt.toISOString(),
    },
  });
}
