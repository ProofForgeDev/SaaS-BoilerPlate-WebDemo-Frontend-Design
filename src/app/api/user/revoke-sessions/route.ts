import { NextResponse } from "next/server";
import { getCurrentUser, logActivity } from "@/lib/auth/session";

// POST /api/user/revoke-sessions — demo endpoint that just logs and returns ok.
// In production this would invalidate all session JWTs / delete Session rows.
export async function POST(req: Request) {
  try {
    const sessionUser = await getCurrentUser();
    if (!sessionUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await logActivity({
      userId: sessionUser.id,
      action: "user.revoked_sessions",
      target: "user",
      ip: req.headers.get("x-forwarded-for") ?? undefined,
    });

    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("[POST /api/user/revoke-sessions]", e);
    return NextResponse.json(
      { error: "Something went wrong." },
      { status: 500 }
    );
  }
}
