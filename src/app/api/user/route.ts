import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { getCurrentUser, logActivity } from "@/lib/auth/session";

const patchSchema = z.object({
  name: z.string().min(1, "Name is required").max(80, "Name is too long"),
});

// PATCH /api/user — update profile (name)
export async function PATCH(req: Request) {
  try {
    const sessionUser = await getCurrentUser();
    if (!sessionUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json().catch(() => ({}));
    const parsed = patchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid input" },
        { status: 400 }
      );
    }

    const updated = await db.user.update({
      where: { id: sessionUser.id },
      data: { name: parsed.data.name.trim() },
      select: { id: true, name: true, email: true, updatedAt: true },
    });

    await logActivity({
      userId: sessionUser.id,
      action: "user.updated_profile",
      target: "user",
      metadata: { name: updated.name },
      ip: req.headers.get("x-forwarded-for") ?? undefined,
    });

    return NextResponse.json({ ok: true, user: updated });
  } catch (e) {
    console.error("[PATCH /api/user]", e);
    return NextResponse.json(
      { error: "Something went wrong." },
      { status: 500 }
    );
  }
}

// DELETE /api/user — permanently delete account (cascade handled by Prisma)
export async function DELETE(req: Request) {
  try {
    const sessionUser = await getCurrentUser();
    if (!sessionUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Log BEFORE deleting so the foreign key still resolves.
    await logActivity({
      userId: sessionUser.id,
      action: "user.deleted_account",
      target: "user",
      metadata: { email: sessionUser.email },
      ip: req.headers.get("x-forwarded-for") ?? undefined,
    });

    // Prisma schema cascades Accounts, Sessions, Subscription, ApiKeys,
    // TeamMemberships, owned Teams, UsageRecords. ActivityLog is SetNull.
    await db.user.delete({ where: { id: sessionUser.id } });

    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("[DELETE /api/user]", e);
    return NextResponse.json(
      { error: "Something went wrong." },
      { status: 500 }
    );
  }
}
