"use client";

import { motion } from "framer-motion";
import { Check, Terminal, Webhook, Database } from "lucide-react";
import { SectionHeading } from "@/components/landing/features";

const CODE_SAMPLE = `// Create a Stripe Checkout session — typed end-to-end
export async function createCheckout(
  userId: string,
  priceId: string
) {
  // validated by zod, typed by Prisma
  const sub = await db.subscription.upsert({
    where: { userId },
    create: { userId, plan: "pro" },
    update: {},
  });

  return stripe.checkout.sessions.create({
    mode: "subscription",
    line_items: [{ price: priceId, quantity: 1 }],
    success_url: "/billing?status=success",
    cancel_url: "/billing?status=canceled",
    customer: sub.stripeCustomerId ?? undefined,
    metadata: { userId },
  });
}`;

export function LandingShowcase() {
  return (
    <section className="relative py-20 sm:py-28">
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute left-1/2 top-1/2 h-[400px] w-[700px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand-gradient-soft opacity-40 blur-[120px]" />
      </div>
      <div className="mx-auto max-w-6xl px-4">
        <SectionHeading
          eyebrow="Developer experience"
          title={
            <>
              Built like you'd build it —{" "}
              <span className="text-gradient">only faster.</span>
            </>
          }
          subtitle="Typed end-to-end, env-validated, and documented. Your future self will thank you."
        />

        <div className="mt-14 grid gap-5 lg:grid-cols-5">
          {/* Code panel */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.5 }}
            className="lg:col-span-3 overflow-hidden rounded-2xl border border-border/60 glass-strong"
          >
            <div className="flex items-center gap-2 border-b border-border/50 px-4 py-2.5">
              <Terminal className="h-3.5 w-3.5 text-foreground/50" />
              <span className="text-xs text-foreground/50">
                lib/stripe/checkout.ts
              </span>
            </div>
            <pre className="overflow-x-auto p-5 text-[12.5px] leading-relaxed scrollbar-thin">
              <code className="font-mono whitespace-pre">{CODE_SAMPLE}</code>
            </pre>
          </motion.div>

          {/* Side cards */}
          <div className="grid gap-5 lg:col-span-2">
            <FeatureMini
              icon={Database}
              title="Prisma + typed queries"
              desc="SQLite for dev, PostgreSQL for prod. One schema, zero rewrites."
              ticks={["Migrations ready", "Type-safe client", "SQLite → Postgres"]}
            />
            <FeatureMini
              icon={Webhook}
              title="Webhooks that don't bite"
              desc="Signature-verified Stripe webhooks with idempotent handlers."
              ticks={["Signed & verified", "Idempotent", "Replay-safe"]}
            />
          </div>
        </div>
      </div>
    </section>
  );
}

function FeatureMini({
  icon: Icon,
  title,
  desc,
  ticks,
}: {
  icon: typeof Database;
  title: string;
  desc: string;
  ticks: string[];
}) {
  return (
    <div className="rounded-2xl border border-border/60 bg-card/40 p-5">
      <div className="flex items-center gap-3">
        <div className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-brand-gradient-soft">
          <Icon className="h-4 w-4" />
        </div>
        <h4 className="text-sm font-semibold">{title}</h4>
      </div>
      <p className="mt-3 text-sm text-foreground/60">{desc}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {ticks.map((t) => (
          <span
            key={t}
            className="inline-flex items-center gap-1 rounded-full border border-border/50 bg-background/40 px-2 py-0.5 text-[11px] text-foreground/60"
          >
            <Check className="h-3 w-3 text-emerald-400" />
            {t}
          </span>
        ))}
      </div>
    </div>
  );
}
