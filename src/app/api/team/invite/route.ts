import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { getCurrentUser, logActivity } from "@/lib/auth/session";
import { ensureUserTeam } from "@/lib/auth/team";
import { hashPassword } from "@/lib/auth/password";

const schema = z.object({
  email: z.string().email("Enter a valid email").toLowerCase().trim(),
  role: z.enum(["admin", "member", "viewer"]).default("member"),
});

/** POST /api/team/invite — invite by email. */
export async function POST(req: Request) {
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
        { error: "forbidden", message: "Only owners and admins can invite members." },
        { status: 403 }
      );
    }

    const body = await req.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "invalid_input", message: parsed.error.issues[0]?.message },
        { status: 400 }
      );
    }

    const { email, role } = parsed.data;

    // Don't invite self.
    if (email === user.email) {
      return NextResponse.json(
        { error: "invalid_input", message: "You can't invite yourself." },
        { status: 400 }
      );
    }

    // Find or create the invitee (placeholder user since there's no email sending).
    let invitee = await db.user.findUnique({ where: { email } });
    if (!invitee) {
      const localPart = email.split("@")[0] ?? "user";
      invitee = await db.user.create({
        data: {
          email,
          name: localPart.charAt(0).toUpperCase() + localPart.slice(1),
          passwordHash: hashPassword(Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2)),
          subscription: {
            create: {
              plan: "free",
              status: "active",
              currentPeriodStart: new Date(),
              currentPeriodEnd: new Date(Date.now() + 1000 * 60 * 60 * 24 * 365),
            },
          },
        },
      });
    }

    // Skip if already a member.
    const existing = await db.teamMember.findUnique({
      where: { teamId_userId: { teamId: team.id, userId: invitee.id } },
    });
    if (existing) {
      return NextResponse.json(
        { error: "already_member", message: "That user is already on the team." },
        { status: 409 }
      );
    }

    await db.teamMember.create({
      data: { teamId: team.id, userId: invitee.id, role },
    });

    await logActivity({
      userId: user.id,
      teamId: team.id,
      action: "team.invited",
      target: email,
      metadata: { role, inviteeId: invitee.id },
      ip: req.headers.get("x-forwarded-for") ?? undefined,
    });

    return NextResponse.json({ ok: true, member: { email, role } });
  } catch (e) {
    console.error("[POST /api/team/invite]", e);
    return NextResponse.json({ error: "internal_error" }, { status: 500 });
  }
}
