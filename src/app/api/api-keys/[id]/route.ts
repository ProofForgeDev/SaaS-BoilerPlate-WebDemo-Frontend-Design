import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser, logActivity } from "@/lib/auth/session";

/** DELETE /api/api-keys/[id] — revoke (soft delete) an API key. */
export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    const key = await db.apiKey.findFirst({
      where: { id, userId: user.id, revokedAt: null },
    });
    if (!key) {
      return NextResponse.json({ error: "not_found" }, { status: 404 });
    }

    await db.apiKey.update({
      where: { id },
      data: { revokedAt: new Date() },
    });

    await logActivity({
      userId: user.id,
      action: "api_key.revoked",
      target: key.name,
      metadata: { id: key.id, prefix: key.keyPrefix },
      ip: req.headers.get("x-forwarded-for") ?? undefined,
    });

    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("[DELETE /api/api-keys/[id]]", e);
    return NextResponse.json({ error: "internal_error" }, { status: 500 });
  }
}
