import { NextResponse } from "next/server";
import { getCurrentUser, logActivity } from "@/lib/auth/session";

// Mock Stripe Billing Portal.
//
// In production you would create a portal session and redirect:
//   const session = await stripe.billingPortal.sessions.create({
//     customer: stripeCustomerId,
//     return_url: `${origin}/billing`,
//   });
//   return NextResponse.json({ ok: true, url: session.url });
//
// Here we just log the open event and let the client render a mock
// portal Dialog. The Dialog handles cancel / cosmetic actions itself.

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await logActivity({
      userId: user.id,
      action: "billing.portal_opened",
      ip: req.headers.get("x-forwarded-for") ?? undefined,
    });

    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("[stripe/portal]", e);
    return NextResponse.json(
      { error: "Failed to open portal." },
      { status: 500 }
    );
  }
}
