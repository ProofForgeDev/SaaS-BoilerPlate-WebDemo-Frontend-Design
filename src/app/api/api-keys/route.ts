import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { getCurrentUser, logActivity } from "@/lib/auth/session";
import { generateApiKey } from "@/lib/auth/password";

/** GET /api/api-keys — list the current user's API keys (never returns the secret). */
export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const keys = await db.apiKey.findMany({
    where: { userId: user.id, revokedAt: null },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      name: true,
      keyPrefix: true,
      lastUsedAt: true,
      lastUsedIp: true,
      createdAt: true,
    },
  });
  return NextResponse.json({ keys });
}

const createSchema = z.object({
  name: z.string().min(1, "Name is required").max(60).trim(),
});

/** POST /api/api-keys — mint a new API key. The full secret is returned ONCE. */
export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const parsed = createSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "invalid_input", message: parsed.error.issues[0]?.message },
        { status: 400 }
      );
    }

    const { key, prefix, hash } = generateApiKey();

    const created = await db.apiKey.create({
      data: {
        userId: user.id,
        name: parsed.data.name,
        keyPrefix: prefix,
        keyHash: hash,
      },
    });

    await logActivity({
      userId: user.id,
      action: "api_key.created",
      target: parsed.data.name,
      metadata: { id: created.id, prefix },
      ip: req.headers.get("x-forwarded-for") ?? undefined,
    });

    return NextResponse.json({
      key, // ← full secret — only returned at creation time
      apiKey: {
        id: created.id,
        name: created.name,
        prefix: created.keyPrefix,
        createdAt: created.createdAt,
      },
    });
  } catch (e) {
    console.error("[POST /api/api-keys]", e);
    return NextResponse.json({ error: "internal_error" }, { status: 500 });
  }
}
