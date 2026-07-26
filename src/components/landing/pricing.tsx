"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Check, Sparkles, ArrowRight } from "lucide-react";
import { PLANS } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { SectionHeading } from "@/components/landing/features";

export function LandingPricing() {
  const [yearly, setYearly] = useState(false);

  return (
    <section id="pricing" className="relative py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-4">
        <SectionHeading
          eyebrow="Pricing"
          title={
            <>
              One-time payment.{" "}
              <span className="text-gradient">Yours forever.</span>
            </>
          }
          subtitle="Buy the boilerplate once. Build unlimited products. Keep every update."
        />

        <div className="mt-8 flex items-center justify-center gap-3">
          <span
            className={cn(
              "text-sm transition-colors",
              !yearly ? "text-foreground" : "text-foreground/50"
            )}
          >
            Demo: monthly
          </span>
          <button
            onClick={() => setYearly((v) => !v)}
            className="relative h-7 w-12 rounded-full border border-border/60 bg-background/40 p-0.5 transition-colors"
            aria-label="Toggle billing period"
          >
            <motion.span
              layout
              transition={{ type: "spring", stiffness: 500, damping: 32 }}
              className={cn(
                "block h-5 w-5 rounded-full bg-brand-gradient",
                yearly ? "translate-x-5" : "translate-x-0"
              )}
            />
          </button>
          <span
            className={cn(
              "text-sm transition-colors",
              yearly ? "text-foreground" : "text-foreground/50"
            )}
          >
            Demo: yearly{" "}
            <span className="ml-1 rounded-full bg-emerald-400/15 px-1.5 py-0.5 text-[10px] font-medium text-emerald-400">
              2 months free
            </span>
          </span>
        </div>

        <div className="mt-12 grid gap-5 lg:grid-cols-3">
          {PLANS.map((plan, i) => (
            <motion.div
              key={plan.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.4, delay: i * 0.08 }}
              className={cn(
                "relative flex flex-col rounded-2xl border p-6 transition-all",
                plan.highlight
                  ? "border-transparent border-gradient glow-brand bg-card/60"
                  : "border-border/60 bg-card/40 hover:bg-card/60"
              )}
            >
              {plan.highlight && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <span className="inline-flex items-center gap-1 rounded-full bg-brand-gradient px-3 py-1 text-[11px] font-semibold text-white shadow-lg">
                    <Sparkles className="h-3 w-3" /> Most popular
                  </span>
                </div>
              )}
              <div className="flex items-baseline justify-between">
                <h3 className="text-lg font-semibold">{plan.name}</h3>
              </div>
              <p className="mt-1 text-sm text-foreground/55">
                {plan.description}
              </p>
              <div className="mt-5 flex items-baseline gap-1">
                <span className="text-4xl font-semibold tracking-tight">
                  ${yearly ? plan.yearly : plan.price}
                </span>
                <span className="text-sm text-foreground/50">
                  {plan.price === 0 ? plan.period : yearly ? "/yr" : plan.period}
                </span>
              </div>
              <Button
                asChild
                className={cn("mt-5 w-full", !plan.highlight && "variant-outline")}
                variant={plan.highlight ? "default" : "outline"}
              >
                <Link href="/register">
                  {plan.cta}
                  <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
                </Link>
              </Button>
              <ul className="mt-6 space-y-2.5">
                {plan.features.map((f) => (
                  <li
                    key={f}
                    className="flex items-start gap-2.5 text-sm text-foreground/70"
                  >
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                    {f}
                  </li>
                ))}
              </ul>
            </motion.div>
          ))}
        </div>

        <p className="mt-8 text-center text-xs text-foreground/45">
          Prices shown are the demo app's subscription tiers (Free / Pro $29 /
          Enterprise $99). The boilerplate itself is a one-time $149 purchase.
        </p>
      </div>
    </section>
  );
}
