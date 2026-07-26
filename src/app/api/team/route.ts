import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { getCurrentUser, logActivity } from "@/lib/auth/session";
import { ensureUserTeam } from "@/lib/auth/team";

/** GET /api/team — current user's team + members. */
export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const team = await ensureUserTeam(user.id);
  if (!team) {
    return NextResponse.json({ error: "not_found" }, { status: 404 });
  }

  return NextResponse.json({
    team: {
      id: team.id,
      name: team.name,
      slug: team.slug,
      plan: team.plan,
      ownerId: team.ownerId,
      createdAt: team.createdAt,
    },
    members: team.members.map((m) => ({
      id: m.id,
      userId: m.userId,
      role: m.role,
      joinedAt: m.joinedAt,
      name: m.user.name,
      email: m.user.email,
      image: m.user.image,
    })),
  });
}

const patchSchema = z.object({
  name: z.string().min(1, "Name is required").max(60).trim(),
  defaultRole: z.enum(["admin", "member", "viewer"]).optional(),
});

/** PATCH /api/team — update team name (owner/admin only). */
export async function PATCH(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "unauthorized" }, { status: 401 });
    }

    const team = await ensureUserTeam(user.id);
    if (!team) {
      return NextResponse.json({ error: "not_found" }, { status: 404 });
    }

    const me = team.members.find((m) => m.userId === user.id);
    if (!me || (me.role !== "owner" && me.role !== "admin")) {
      return NextResponse.json(
        { error: "forbidden", message: "Only owners and admins can edit the team." },
        { status: 403 }
      );
    }

    const body = await req.json();
    const parsed = patchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "invalid_input", message: parsed.error.issues[0]?.message },
        { status: 400 }
      );
    }

    const updated = await db.team.update({
      where: { id: team.id },
      data: { name: parsed.data.name },
    });

    await logActivity({
      userId: user.id,
      teamId: team.id,
      action: "team.updated",
      target: team.name,
      metadata: { name: parsed.data.name },
      ip: req.headers.get("x-forwarded-for") ?? undefined,
    });

    return NextResponse.json({
      team: {
        id: updated.id,
        name: updated.name,
        slug: updated.slug,
        plan: updated.plan,
        ownerId: updated.ownerId,
      },
    });
  } catch (e) {
    console.error("[PATCH /api/team]", e);
    return NextResponse.json({ error: "internal_error" }, { status: 500 });
  }
}
