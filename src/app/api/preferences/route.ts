import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { getCurrentUser, logActivity } from "@/lib/auth/session";

const preferencesSchema = z.object({
  accent: z.string().optional(),
  theme: z.enum(["dark", "light"]).optional(),
  reduceMotion: z.boolean().optional(),
  compactMode: z.boolean().optional(),
});

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  // Fetch fresh from DB (session user doesn't include preferences)
  const dbUser = await db.user.findUnique({
    where: { id: user.id },
    select: { preferences: true },
  });

  let prefs: Record<string, unknown> = {};
  try {
    prefs = dbUser?.preferences ? JSON.parse(dbUser.preferences) : {};
  } catch {
    prefs = {};
  }

  return NextResponse.json({ preferences: prefs });
}

export async function PATCH(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  const parsed = preferencesSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid preferences" },
      { status: 400 }
    );
  }

  // Merge with existing preferences (fetch fresh from DB)
  const dbUser = await db.user.findUnique({
    where: { id: user.id },
    select: { preferences: true },
  });
  let existing: Record<string, unknown> = {};
  try {
    existing = dbUser?.preferences ? JSON.parse(dbUser.preferences) : {};
  } catch {
    existing = {};
  }

  const merged = { ...existing, ...parsed.data };

  await db.user.update({
    where: { id: user.id },
    data: { preferences: JSON.stringify(merged) },
  });

  return NextResponse.json({ preferences: merged });
}
