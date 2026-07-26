import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { getCurrentUser, logActivity } from "@/lib/auth/session";

const updateSchema = z.object({
  name: z.string().min(1).max(60).optional(),
  description: z.string().max(280).optional(),
  color: z.string().optional(),
  status: z.enum(["active", "paused", "archived"]).optional(),
  apiKeyId: z.string().nullable().optional(),
});

export async function GET(
  req: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { slug } = await params;
  const project = await db.project.findUnique({
    where: { userId_slug: { userId: user.id, slug } },
  });

  if (!project) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json({ project });
}

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { slug } = await params;
  const project = await db.project.findUnique({
    where: { userId_slug: { userId: user.id, slug } },
  });
  if (!project) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const body = await req.json().catch(() => ({}));
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 }
    );
  }

  const data: Record<string, unknown> = {};
  if (parsed.data.name !== undefined) data.name = parsed.data.name;
  if (parsed.data.description !== undefined) data.description = parsed.data.description;
  if (parsed.data.color !== undefined) data.color = parsed.data.color;
  if (parsed.data.status !== undefined) data.status = parsed.data.status;
  if (parsed.data.apiKeyId !== undefined) {
    // Verify the API key belongs to the user (if assigning, not unassigning)
    if (parsed.data.apiKeyId !== null) {
      const key = await db.apiKey.findUnique({
        where: { id: parsed.data.apiKeyId },
      });
      if (!key || key.userId !== user.id || key.revokedAt) {
        return NextResponse.json(
          { error: "Invalid or unauthorized API key." },
          { status: 400 }
        );
      }
    }
    data.apiKeyId = parsed.data.apiKeyId;
  }

  const updated = await db.project.update({
    where: { id: project.id },
    data,
  });

  await logActivity({
    userId: user.id,
    action: "project.updated",
    target: updated.name,
    metadata: { id: updated.id, changes: Object.keys(data) },
    ip: req.headers.get("x-forwarded-for") ?? undefined,
  });

  return NextResponse.json({ project: updated });
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { slug } = await params;
  const project = await db.project.findUnique({
    where: { userId_slug: { userId: user.id, slug } },
  });
  if (!project) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  await db.project.delete({ where: { id: project.id } });
  await logActivity({
    userId: user.id,
    action: "project.deleted",
    target: project.name,
    ip: req.headers.get("x-forwarded-for") ?? undefined,
  });

  return NextResponse.json({ ok: true });
}
