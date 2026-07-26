import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { getCurrentUser, logActivity } from "@/lib/auth/session";

const COLORS = ["indigo", "purple", "pink", "emerald", "amber", "cyan", "rose"];

function slugify(name: string) {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40) || `proj-${Math.random().toString(36).slice(2, 8)}`;
}

const createSchema = z.object({
  name: z.string().min(1).max(60),
  description: z.string().max(280).optional(),
  color: z.enum(COLORS as [string, ...string[]]).default("indigo"),
});

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const projects = await db.project.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ projects });
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 }
    );
  }

  const { name, description, color } = parsed.data;
  const slug = slugify(name);

  const existing = await db.project.findUnique({
    where: { userId_slug: { userId: user.id, slug } },
  });
  if (existing) {
    return NextResponse.json(
      { error: "A project with that name already exists." },
      { status: 409 }
    );
  }

  const project = await db.project.create({
    data: { name, slug, description, color, userId: user.id },
  });

  await logActivity({
    userId: user.id,
    action: "project.created",
    target: project.name,
    metadata: { id: project.id, slug: project.slug },
    ip: req.headers.get("x-forwarded-for") ?? undefined,
  });

  return NextResponse.json({ project });
}

export async function DELETE(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });

  const project = await db.project.findUnique({ where: { id } });
  if (!project || project.userId !== user.id) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  await db.project.delete({ where: { id } });
  await logActivity({
    userId: user.id,
    action: "project.deleted",
    target: project.name,
    ip: req.headers.get("x-forwarded-for") ?? undefined,
  });

  return NextResponse.json({ ok: true });
}
