import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth/session";

/** GET /api/webhooks/[id]/deliveries — recent delivery attempts for a webhook. */
export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;

  // Verify the webhook belongs to the user
  const webhook = await db.webhook.findUnique({ where: { id } });
  if (!webhook || webhook.userId !== user.id) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const deliveries = await db.webhookDelivery.findMany({
    where: { webhookId: id },
    orderBy: { createdAt: "desc" },
    take: 20,
  });

  const stats = {
    total: await db.webhookDelivery.count({ where: { webhookId: id } }),
    success: await db.webhookDelivery.count({ where: { webhookId: id, success: true } }),
    failed: await db.webhookDelivery.count({ where: { webhookId: id, success: false } }),
  };

  return NextResponse.json({
    deliveries: deliveries.map((d) => ({
      id: d.id,
      event: d.event,
      statusCode: d.statusCode,
      success: d.success,
      duration: d.duration,
      response: d.response?.slice(0, 200) ?? null,
      attempt: d.attempt,
      createdAt: d.createdAt.toISOString(),
    })),
    stats,
  });
}
