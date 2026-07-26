import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { logActivity } from "@/lib/auth/session";

// Mock Stripe webhook handler.
//
// ─── In production ────────────────────────────────────────────────────
// Verify the Stripe-Signature header against STRIPE_WEBHOOK_SECRET
// using the raw request body, then parse the event:
//
//   const sig = req.headers.get("stripe-signature");
//   const raw = await req.text();
//   const event = stripe.webhooks.constructEvent(
//     raw, sig, env.STRIPE_WEBHOOK_SECRET
//   );
//
// In this demo we trust the JSON body. DO NOT deploy this as-is.
// ──────────────────────────────────────────────────────────────────────

type MockSubscriptionObject = {
  id?: string;
  customer?: string;
  status?: string;
  cancel_at_period_end?: boolean;
  current_period_start?: number;
  current_period_end?: number;
  items?: {
    data?: Array<{ price?: { id?: string } }>;
  };
  metadata?: { userId?: string };
};

type MockEvent = {
  id?: string;
  type?: string;
  livemode?: boolean;
  data?: { object?: MockSubscriptionObject };
};

function priceIdToPlan(priceId?: string): string {
  if (priceId === "price_pro_monthly") return "pro";
  if (priceId === "price_enterprise_monthly") return "enterprise";
  return "free";
}

function statusToPlan(status?: string, priceId?: string): string {
  if (status === "canceled") return "free";
  return priceIdToPlan(priceId);
}

export async function POST(req: Request) {
  let event: MockEvent;
  try {
    event = (await req.json()) as MockEvent;
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const type = event.type ?? "unknown";
  const obj = event.data?.object ?? {};
  const userId = obj.metadata?.userId;
  const priceId = obj.items?.data?.[0]?.price?.id;
  const status = obj.status;

  // Always log — this is the audit trail for the mock Stripe flow.
  await logActivity({
    userId: userId ?? undefined,
    action: `stripe.webhook.${type}`,
    metadata: {
      eventId: event.id,
      type,
      livemode: event.livemode ?? false,
      subscriptionId: obj.id,
      customerId: obj.customer,
      status,
      priceId,
    },
    ip: req.headers.get("x-forwarded-for") ?? undefined,
  });

  // Idempotent upsert — only customer.subscription.* events carry a
  // subscription object we can persist. Real Stripe sends many other
  // event types (invoice.*, charge.*, etc.) which we simply log here.
  if (
    userId &&
    type.startsWith("customer.subscription.") &&
    obj.id
  ) {
    try {
      const plan = statusToPlan(status, priceId);
      await db.subscription.upsert({
        where: { userId },
        create: {
          userId,
          plan,
          status: status ?? "active",
          stripeCustomerId: obj.customer ?? null,
          stripeSubscriptionId: obj.id,
          stripePriceId: priceId ?? null,
          currentPeriodStart: obj.current_period_start
            ? new Date(obj.current_period_start * 1000)
            : new Date(),
          currentPeriodEnd: obj.current_period_end
            ? new Date(obj.current_period_end * 1000)
            : new Date(Date.now() + 1000 * 60 * 60 * 24 * 30),
          cancelAtPeriodEnd: obj.cancel_at_period_end ?? false,
        },
        update: {
          plan,
          status: status ?? undefined,
          stripeCustomerId: obj.customer ?? undefined,
          stripeSubscriptionId: obj.id,
          stripePriceId: priceId ?? undefined,
          currentPeriodStart: obj.current_period_start
            ? new Date(obj.current_period_start * 1000)
            : undefined,
          currentPeriodEnd: obj.current_period_end
            ? new Date(obj.current_period_end * 1000)
            : undefined,
          cancelAtPeriodEnd: obj.cancel_at_period_end ?? undefined,
        },
      });
    } catch (e) {
      console.error("[stripe/webhook] upsert failed", e);
      // Don't fail the webhook — Stripe would retry forever.
    }
  }

  return NextResponse.json({ received: true });
}
