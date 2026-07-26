import { notFound } from "next/navigation";
import { getCurrentUserWithSubscription } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { ProjectDetailClient } from "@/components/dashboard/project-detail-client";

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const user = await getCurrentUserWithSubscription();
  if (!user) return null;

  const { slug } = await params;
  const project = await db.project.findUnique({
    where: { userId_slug: { userId: user.id, slug } },
  });

  if (!project) notFound();

  const apiKey = project.apiKeyId
    ? await db.apiKey.findUnique({ where: { id: project.apiKeyId } })
    : null;

  // Fetch all of the user's non-revoked API keys for the assignment dropdown
  const availableKeys = await db.apiKey.findMany({
    where: { userId: user.id, revokedAt: null },
    orderBy: { createdAt: "desc" },
    select: { id: true, name: true, keyPrefix: true, lastUsedAt: true },
  });

  // Generate 30 days of mock usage data
  const usageData = Array.from({ length: 30 }).map((_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (29 - i));
    const base = 800 + Math.sin(i / 3) * 300 + i * 15;
    return {
      date: d.toISOString().slice(5, 10),
      requests: Math.round(base + Math.random() * 200),
      errors: Math.round(Math.max(0, (base * 0.02) + Math.random() * 20)),
    };
  });

  const totalRequests = usageData.reduce((s, d) => s + d.requests, 0);
  const totalErrors = usageData.reduce((s, d) => s + d.errors, 0);
  const errorRate = ((totalErrors / totalRequests) * 100).toFixed(2);
  const avgLatency = Math.round(80 + Math.random() * 40);

  const serializedProject = {
    id: project.id,
    name: project.name,
    slug: project.slug,
    description: project.description,
    status: project.status,
    color: project.color,
    createdAt: project.createdAt.toISOString(),
    updatedAt: project.updatedAt.toISOString(),
    apiKeyId: project.apiKeyId,
  };

  return (
    <ProjectDetailClient
      project={serializedProject}
      apiKeyName={apiKey?.name ?? null}
      apiKeyPrefix={apiKey?.keyPrefix ?? null}
      apiKeyId={project.apiKeyId}
      availableKeys={availableKeys.map((k) => ({
        id: k.id,
        name: k.name,
        keyPrefix: k.keyPrefix,
        lastUsedAt: k.lastUsedAt?.toISOString() ?? null,
      }))}
      stats={{
        totalRequests,
        totalErrors,
        errorRate,
        avgLatency,
        usageData,
      }}
      plan={user.subscription?.plan ?? "free"}
    />
  );
}
