import { db } from "@/lib/db";
import type { Team, TeamMember, User } from "@prisma/client";

export type TeamWithMembers = Team & {
  members: (TeamMember & { user: Pick<User, "id" | "name" | "email" | "image"> })[];
};

/**
 * Returns the current user's first team membership. If the user has no team,
 * creates a "personal team" on the fly so the dashboard always has data.
 *
 * The current user becomes the owner of that auto-created team.
 */
export async function ensureUserTeam(userId: string): Promise<TeamWithMembers | null> {
  let membership = await db.teamMember.findFirst({
    where: { userId },
    include: {
      team: { include: { members: { include: { user: true } } } },
    },
  });

  if (membership) {
    return {
      ...membership.team,
      members: membership.team.members.map((m) => ({
        ...m,
        user: {
          id: m.user.id,
          name: m.user.name,
          email: m.user.email,
          image: m.user.image,
        },
      })),
    };
  }

  // No team yet — create a personal one.
  const user = await db.user.findUnique({ where: { id: userId } });
  if (!user) return null;

  const baseName = user.name?.trim()
    ? `${user.name.split(" ")[0]}'s workspace`
    : "My workspace";

  const slug = await uniqueSlug(user.email.split("@")[0] ?? "workspace");

  const team = await db.team.create({
    data: {
      name: baseName,
      slug,
      ownerId: user.id,
      plan: "free",
      members: {
        create: { userId: user.id, role: "owner" },
      },
    },
    include: { members: { include: { user: true } } },
  });

  return {
    ...team,
    members: team.members.map((m) => ({
      ...m,
      user: {
        id: m.user.id,
        name: m.user.name,
        email: m.user.email,
        image: m.user.image,
      },
    })),
  };
}

/** Returns the membership row for the current user within their team. */
export async function getUserMembership(userId: string) {
  return db.teamMember.findFirst({
    where: { userId },
    include: { team: true },
  });
}

const SLUG_RE = /[^a-z0-9-]/g;
async function uniqueSlug(base: string): Promise<string> {
  const slug =
    base.toLowerCase().replace(SLUG_RE, "-").replace(/-+/g, "-").replace(/^-|-$/g, "") ||
    "workspace";
  let candidate = slug;
  let n = 1;
  while (await db.team.findUnique({ where: { slug: candidate } })) {
    n += 1;
    candidate = `${slug}-${n}`;
  }
  return candidate;
}
