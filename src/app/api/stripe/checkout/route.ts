import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser, logActivity } from "@/lib/auth/session";
import { PLANS } from "@/lib/constants";
import { isDemoMode } from "@/lib/env";

// Mock Stripe Checkout.
//
// In production (with STRIPE_SECRET_KEY set) you would call:
//   const session = await stripe.checkout.sessions.create({
//     mode: "subscription",
//     payment_method_types: ["card"],
//     line_items: [{ price: priceId, quantity: 1 }],
//     success_url: `${origin}/billing?status=success`,
//     cancel_url: `${origin}/billing?status=canceled`,
//     customer: existingStripeCustomerId,
//     metadata: { userId },
//   });
//   return NextResponse.json({ ok: true, url: session.url });
//
// In demo mode we just update the subscription record directly so the
// whole flow works without a real Stripe account.

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
    }

    const { priceId, plan } =
      (body as { priceId?: string | null; plan?: string }) ?? {};

    const targetPlan = PLANS.find(
      (p) => p.id === plan || (priceId && p.stripePriceId === priceId)
    );
    if (!targetPlan) {
      return NextResponse.json({ error: "Unknown plan" }, { status: 400 });
    }

    // Simulate Stripe's round-trip latency so loading states feel real.
    await new Promise((r) => setTimeout(r, 600));

    const now = new Date();
    const periodEnd = new Date(now.getTime() + 1000 * 60 * 60 * 24 * 30);
    const seats =
      targetPlan.limits.seats > 0 ? targetPlan.limits.seats : 50;

    if (!isDemoMode) {
      // Real Stripe keys are configured — but we still mock for this demo build.
      // Swap this branch for the real stripe.checkout.sessions.create call.
      return NextResponse.json(
        {
          error:
            "Stripe production mode is not enabled in this demo build. Set isDemoMode=true.",
        },
        { status: 501 }
      );
    }

    const stripeCustomerId = `cus_demo_${user.id.slice(-8)}`;
    const stripeSubscriptionId = `sub_demo_${Date.now()}`;

    await db.subscription.upsert({
      where: { userId: user.id },
      create: {
        userId: user.id,
        plan: targetPlan.id,
        status: "active",
        stripePriceId: targetPlan.stripePriceId,
        stripeCustomerId,
        stripeSubscriptionId,
        currentPeriodStart: now,
        currentPeriodEnd: periodEnd,
        cancelAtPeriodEnd: false,
        seats,
      },
      update: {
        plan: targetPlan.id,
        status: "active",
        stripePriceId: targetPlan.stripePriceId,
        stripeCustomerId,
        stripeSubscriptionId,
        currentPeriodStart: now,
        currentPeriodEnd: periodEnd,
        cancelAtPeriodEnd: false,
        seats,
      },
    });

    await logActivity({
      userId: user.id,
      action: "billing.upgraded",
      target: targetPlan.id,
      metadata: {
        plan: targetPlan.id,
        priceId: targetPlan.stripePriceId,
        amount: targetPlan.price,
        demoMode: true,
      },
      ip: req.headers.get("x-forwarded-for") ?? undefined,
    });

    return NextResponse.json({
      ok: true,
      url: "/billing?status=success",
      plan: targetPlan.id,
    });
  } catch (e) {
    console.error("[stripe/checkout]", e);
    return NextResponse.json(
      { error: "Checkout failed. Please try again." },
      { status: 500 }
    );
  }
}
