import "next-auth";
import type { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { hashApiKey } from "@/lib/auth/password";
import { getCurrentUser, type SessionUser } from "@/lib/auth/session";

/**
 * Resolve the requesting user from either a NextAuth session OR an
 * `Authorization: Bearer nbla_...` API key header.
 *
 * Returns `{ user, apiKey }` so handlers can rate-limit by key id and
 * stamp `lastUsedAt` on the key. Returns `{ user: null }` when no auth.
 */
export async function getRequestUser(req: Request | NextRequest): Promise<{
  user: SessionUser | null;
  apiKey: { id: string; name: string; lastUsedAt: Date | null } | null;
}> {
  // 1. Session (cookie) auth.
  const sessionUser = await getCurrentUser();
  if (sessionUser) {
    return { user: sessionUser, apiKey: null };
  }

  // 2. Bearer API key.
  const authHeader = req.headers.get("authorization") ?? "";
  const [scheme, raw] = authHeader.split(" ");
  if (scheme?.toLowerCase() !== "bearer" || !raw) {
    return { user: null, apiKey: null };
  }
  if (!raw.startsWith("nbla_")) {
    return { user: null, apiKey: null };
  }

  const hash = hashApiKey(raw);
  const key = await db.apiKey.findFirst({
    where: { keyHash: hash, revokedAt: null },
    include: { user: { include: { subscription: true } } },
  });
  if (!key) return { user: null, apiKey: null };

  // Best-effort update lastUsedAt (fire-and-forget, never block).
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? null;
  void db.apiKey
    .update({
      where: { id: key.id },
      data: { lastUsedAt: new Date(), lastUsedIp: ip },
    })
    .catch(() => {});

  return {
    user: {
      id: key.user.id,
      email: key.user.email,
      name: key.user.name,
      image: key.user.image,
      role: key.user.role,
      plan: key.user.subscription?.plan ?? "free",
    },
    apiKey: {
      id: key.id,
      name: key.name,
      lastUsedAt: key.lastUsedAt,
    },
  };
}

/**
 * Require auth (session OR API key). Throws an Error("UNAUTHORIZED") if
 * none. Use `ensureAuth()` to convert into a 401 NextResponse.
 */
export async function requireRequestUser(req: Request | NextRequest) {
  const { user, apiKey } = await getRequestUser(req);
  if (!user) throw new Error("UNAUTHORIZED");
  return { user, apiKey };
}

/** Convert an unauthorized error into a JSON 401 response. */
export function unauthorizedResponse() {
  return Response.json(
    {
      error: "unauthorized",
      message:
        "Authenticate with a session cookie or an `Authorization: Bearer nbla_...` API key.",
    },
    { status: 401 }
  );
}
