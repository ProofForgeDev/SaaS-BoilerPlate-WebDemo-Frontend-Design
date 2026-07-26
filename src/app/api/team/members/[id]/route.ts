import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { getCurrentUser, logActivity } from "@/lib/auth/session";

const roleSchema = z.object({
  role: z.enum(["admin", "member", "viewer"]),
});

function getClientIp(req: Request) {
  return req.headers.get("x-forwarded-for") ?? undefined;
}

/** Resolve the current user's first team membership — used for permission checks. */
async function getMyMembership(userId: string) {
  return db.teamMember.findFirst({
    where: { userId },
    include: { team: true },
  });
}

/** PATCH /api/team/members/[id] — change a member's role. */
export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const target = await db.teamMember.findUnique({
      where: { id },
      include: { team: true },
    });
    if (!target) {
      return NextResponse.json({ error: "not_found" }, { status: 404 });
    }

    const me = await getMyMembership(user.id);
    if (!me || me.teamId !== target.teamId) {
      return NextResponse.json({ error: "forbidden" }, { status: 403 });
    }
    if (me.role !== "owner" && me.role !== "admin") {
      return NextResponse.json(
        { error: "forbidden", message: "Only owners and admins can change roles." },
        { status: 403 }
      );
    }
    if (target.role === "owner") {
      return NextResponse.json(
        { error: "forbidden", message: "Can't change the owner's role." },
        { status: 403 }
      );
    }

    const body = await req.json();
    const parsed = roleSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "invalid_input", message: parsed.error.issues[0]?.message },
        { status: 400 }
      );
    }

    const updated = await db.teamMember.update({
      where: { id },
      data: { role: parsed.data.role },
    });

    await logActivity({
      userId: user.id,
      teamId: target.teamId,
      action: "team.role_changed",
      target: target.userId,
      metadata: { from: target.role, to: parsed.data.role },
      ip: getClientIp(req),
    });

    return NextResponse.json({
      member: {
        id: updated.id,
        role: updated.role,
        userId: updated.userId,
      },
    });
  } catch (e) {
    console.error("[PATCH /api/team/members/[id]]", e);
    return NextResponse.json({ error: "internal_error" }, { status: 500 });
  }
}

/** DELETE /api/team/members/[id] — remove a member. */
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
    const target = await db.teamMember.findUnique({
      where: { id },
      include: { team: true },
    });
    if (!target) {
      return NextResponse.json({ error: "not_found" }, { status: 404 });
    }

    const me = await getMyMembership(user.id);
    if (!me || me.teamId !== target.teamId) {
      return NextResponse.json({ error: "forbidden" }, { status: 403 });
    }
    if (me.role !== "owner" && me.role !== "admin") {
      return NextResponse.json(
        { error: "forbidden", message: "Only owners and admins can remove members." },
        { status: 403 }
      );
    }
    if (target.role === "owner") {
      return NextResponse.json(
        { error: "forbidden", message: "Can't remove the team owner." },
        { status: 403 }
      );
    }
    if (target.userId === user.id) {
      return NextResponse.json(
        { error: "forbidden", message: "You can't remove yourself. Transfer ownership instead." },
        { status: 403 }
      );
    }

    await db.teamMember.delete({ where: { id } });

    await logActivity({
      userId: user.id,
      teamId: target.teamId,
      action: "team.member_removed",
      target: target.userId,
      ip: getClientIp(req),
    });

    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("[DELETE /api/team/members/[id]]", e);
    return NextResponse.json({ error: "internal_error" }, { status: 500 });
  }
}
