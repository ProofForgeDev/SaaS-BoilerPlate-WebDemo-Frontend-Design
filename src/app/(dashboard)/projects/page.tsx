import { getCurrentUserWithSubscription } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { PLANS } from "@/lib/constants";
import { ProjectsManager } from "@/components/dashboard/projects-manager";

export default async function ProjectsPage() {
  const user = await getCurrentUserWithSubscription();
  if (!user) return null;

  const plan = user.subscription?.plan ?? "free";
  const planConfig = PLANS.find((p) => p.id === plan);
  const planLimit = planConfig?.limits.projects ?? 1;

  const projects = await db.project.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
  });

  return (
    <ProjectsManager
      initialProjects={projects.map((p) => ({
        id: p.id,
        name: p.name,
        slug: p.slug,
        description: p.description,
        status: p.status,
        color: p.color,
        createdAt: p.createdAt.toISOString(),
      }))}
      planLimit={planLimit}
      currentPlan={plan}
    />
  );
}
