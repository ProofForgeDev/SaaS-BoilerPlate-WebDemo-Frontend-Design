import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser, logActivity } from "@/lib/auth/session";

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const webhook = await db.webhook.findUnique({ where: { id } });
  if (!webhook || webhook.userId !== user.id) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  await db.webhook.delete({ where: { id } });
  await logActivity({
    userId: user.id,
    action: "webhook.deleted",
    target: webhook.url,
    ip: req.headers.get("x-forwarded-for") ?? undefined,
  });

  return NextResponse.json({ ok: true });
}

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const webhook = await db.webhook.findUnique({ where: { id } });
  if (!webhook || webhook.userId !== user.id) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const body = await req.json().catch(() => ({}));
  const data: Record<string, unknown> = {};
  if (typeof body.active === "boolean") data.active = body.active;
  if (typeof body.url === "string") data.url = body.url;

  const updated = await db.webhook.update({ where: { id }, data });
  return NextResponse.json({
    webhook: {
      id: updated.id,
      url: updated.url,
      active: updated.active,
    },
  });
}
