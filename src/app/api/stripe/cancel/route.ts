import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser, logActivity } from "@/lib/auth/session";

// Mock Stripe subscription cancel.
//
// Mirrors `stripe.subscriptions.update(sub, { cancel_at_period_end: true })`.
// The customer keeps access until currentPeriodEnd, then downgrades to free.

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const sub = await db.subscription.findUnique({
      where: { userId: user.id },
    });
    if (!sub) {
      return NextResponse.json(
        { error: "No subscription found." },
        { status: 404 }
      );
    }
    if (sub.plan === "free") {
      return NextResponse.json(
        { error: "Free plan cannot be cancelled." },
        { status: 400 }
      );
    }

    await db.subscription.update({
      where: { userId: user.id },
      data: { cancelAtPeriodEnd: true },
    });

    await logActivity({
      userId: user.id,
      action: "billing.cancelled",
      target: sub.plan,
      metadata: {
        plan: sub.plan,
        periodEnd: sub.currentPeriodEnd?.toISOString() ?? null,
      },
      ip: req.headers.get("x-forwarded-for") ?? undefined,
    });

    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("[stripe/cancel]", e);
    return NextResponse.json(
      { error: "Failed to cancel subscription." },
      { status: 500 }
    );
  }
}
