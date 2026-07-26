import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/session";
import { ensureUserTeam } from "@/lib/auth/team";
import { TeamManager } from "@/components/dashboard/team-manager";

export const dynamic = "force-dynamic";

export default async function TeamPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?callbackUrl=/team");

  const team = await ensureUserTeam(user.id);
  if (!team) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <p className="text-sm text-foreground/55">Couldn&apos;t load your team.</p>
      </div>
    );
  }

  return (
    <TeamManager
      team={{
        id: team.id,
        name: team.name,
        slug: team.slug,
        plan: team.plan,
        ownerId: team.ownerId,
      }}
      members={team.members.map((m) => ({
        id: m.id,
        userId: m.userId,
        role: m.role as "owner" | "admin" | "member" | "viewer",
        joinedAt: m.joinedAt.toISOString(),
        name: m.user.name,
        email: m.user.email,
        image: m.user.image,
      }))}
      currentUserId={user.id}
    />
  );
}
