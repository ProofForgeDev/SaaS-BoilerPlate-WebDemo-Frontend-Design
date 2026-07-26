"use client";

import { motion } from "framer-motion";
import {
  ShieldCheck,
  CreditCard,
  LayoutDashboard,
  Users,
  KeyRound,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import { FEATURES } from "@/lib/constants";

const ICONS: Record<string, LucideIcon> = {
  ShieldCheck,
  CreditCard,
  LayoutDashboard,
  Users,
  KeyRound,
  Sparkles,
};

export function LandingFeatures() {
  return (
    <section id="features" className="relative py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-4">
        <SectionHeading
          eyebrow="Everything included"
          title={
            <>
              Six pillars.{" "}
              <span className="text-gradient">Zero glue work.</span>
            </>
          }
          subtitle="Each pillar is fully implemented — not stubbed. Open the code and it just works."
        />

        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f, i) => {
            const Icon = ICONS[f.icon];
            return (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.4, delay: i * 0.05 }}
                className="group relative overflow-hidden rounded-2xl border border-border/60 bg-card/40 p-6 transition-all hover:border-border hover:bg-card/70"
              >
                <div className="pointer-events-none absolute -right-12 -top-12 h-32 w-32 rounded-full bg-brand-gradient-soft opacity-0 blur-2xl transition-opacity duration-500 group-hover:opacity-100" />
                <div className="relative">
                  <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-border/60 bg-brand-gradient-soft text-foreground">
                    <Icon className="h-5 w-5 text-foreground" />
                  </div>
                  <h3 className="mt-4 text-base font-semibold">{f.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-foreground/60">
                    {f.desc}
                  </p>
                  <ul className="mt-4 grid grid-cols-2 gap-1.5">
                    {f.points.map((p) => (
                      <li
                        key={p}
                        className="flex items-center gap-1.5 text-[11px] text-foreground/55"
                      >
                        <span className="h-1 w-1 rounded-full bg-brand-gradient" />
                        {p}
                      </li>
                    ))}
                  </ul>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  subtitle,
}: {
  eyebrow: string;
  title: React.ReactNode;
  subtitle?: string;
}) {
  return (
    <div className="mx-auto max-w-2xl text-center">
      <div className="inline-flex items-center gap-2 rounded-full border border-border/60 bg-background/40 px-3 py-1 text-[11px] font-medium uppercase tracking-wider text-foreground/60 backdrop-blur">
        {eyebrow}
      </div>
      <h2 className="mt-4 text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
        {title}
      </h2>
      {subtitle && (
        <p className="mx-auto mt-3 max-w-xl text-pretty text-foreground/60">
          {subtitle}
        </p>
      )}
    </div>
  );
}
