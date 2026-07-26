"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Star, Sparkles, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { STATS } from "@/lib/constants";

export function LandingHero() {
  return (
    <section className="relative overflow-hidden pt-36 pb-20 sm:pt-44 sm:pb-28">
      {/* Background layers */}
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute inset-0 grid-bg mask-fade-b opacity-60" />
        <div className="absolute left-1/2 top-0 h-[520px] w-[820px] -translate-x-1/2 rounded-full bg-brand-gradient-soft blur-[120px]" />
        <div className="absolute -left-20 top-40 h-72 w-72 rounded-full bg-[oklch(0.6_0.22_330/0.18)] blur-[100px]" />
        <div className="absolute -right-10 top-24 h-72 w-72 rounded-full bg-[oklch(0.65_0.22_200/0.14)] blur-[100px]" />
      </div>

      <div className="mx-auto max-w-6xl px-4">
        <div className="mx-auto max-w-3xl text-center">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mx-auto inline-flex items-center gap-2 rounded-full border border-border/60 bg-background/40 px-3.5 py-1.5 text-xs font-medium text-foreground/80 backdrop-blur"
          >
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-400" />
            </span>
            Next.js 15 SaaS Boilerplate · v2.4 shipped
            <Sparkles className="h-3.5 w-3.5 text-foreground/50" />
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.05 }}
            className="mt-6 text-balance text-4xl font-semibold leading-[1.05] tracking-tight sm:text-6xl"
          >
            Ship your SaaS in days,
            <br className="hidden sm:block" /> not{" "}
            <span className="text-gradient animate-gradient">months.</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.12 }}
            className="mx-auto mt-5 max-w-xl text-pretty text-base text-foreground/65 sm:text-lg"
          >
            Nebula is the production-ready Next.js boilerplate with auth,
            Stripe billing, a stunning dashboard, teams, and a developer API.
            Everything wired. Nothing left to glue.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.18 }}
            className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row"
          >
            <Button size="lg" asChild className="group w-full sm:w-auto">
              <Link href="/register">
                Get the boilerplate
                <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </Button>
            <Button
              size="lg"
              variant="outline"
              asChild
              className="w-full border-border/60 bg-background/40 backdrop-blur sm:w-auto"
            >
              <Link href="/dashboard">
                <span className="mr-1.5">▸</span> Live dashboard demo
              </Link>
            </Button>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.26 }}
            className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-foreground/55"
          >
            <span className="inline-flex items-center gap-1.5">
              <Check className="h-3.5 w-3.5 text-emerald-400" /> 14-day refund
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Check className="h-3.5 w-3.5 text-emerald-400" /> Lifetime updates
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Check className="h-3.5 w-3.5 text-emerald-400" /> Commercial
              license
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
              4.9/5 from 1,200+ founders
            </span>
          </motion.div>
        </div>

        {/* Floating dashboard preview */}
        <motion.div
          initial={{ opacity: 0, y: 40, rotateX: 8 }}
          animate={{ opacity: 1, y: 0, rotateX: 0 }}
          transition={{ duration: 0.7, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className="relative mx-auto mt-16 max-w-5xl"
        >
          <div className="absolute -inset-x-10 -top-10 bottom-0 -z-10 rounded-[2rem] bg-brand-gradient-soft blur-3xl" />
          <DashboardPreview />
        </motion.div>

        {/* Stats strip */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.5 }}
          className="mx-auto mt-16 grid max-w-3xl grid-cols-2 gap-4 sm:grid-cols-4"
        >
          {STATS.map((s) => (
            <div key={s.label} className="text-center">
              <div className="text-2xl font-semibold tracking-tight sm:text-3xl">
                {s.value}
              </div>
              <div className="mt-1 text-xs text-foreground/55">{s.label}</div>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

function DashboardPreview() {
  return (
    <div className="overflow-hidden rounded-2xl border border-border/60 glass-strong shadow-2xl shadow-black/40">
      {/* window chrome */}
      <div className="flex items-center gap-2 border-b border-border/50 px-4 py-3">
        <span className="h-3 w-3 rounded-full bg-red-400/80" />
        <span className="h-3 w-3 rounded-full bg-amber-400/80" />
        <span className="h-3 w-3 rounded-full bg-emerald-400/80" />
        <div className="ml-3 flex h-6 flex-1 items-center rounded-md bg-background/40 px-3 text-[11px] text-foreground/40">
          app.nebula.dev/dashboard
        </div>
      </div>
      <div className="grid grid-cols-12">
        {/* mini sidebar */}
        <div className="col-span-3 hidden border-r border-border/40 p-3 sm:block">
          <div className="mb-4 flex items-center gap-2">
            <div className="h-6 w-6 rounded-md bg-brand-gradient" />
            <div className="h-2.5 w-16 rounded-full bg-foreground/20" />
          </div>
          {["Overview", "Analytics", "Billing", "Team", "Settings"].map(
            (item, i) => (
              <div
                key={item}
                className={`mb-1 flex items-center gap-2 rounded-md px-2 py-1.5 text-[11px] ${
                  i === 0
                    ? "bg-brand-gradient-soft text-foreground"
                    : "text-foreground/45"
                }`}
              >
                <span className="h-2 w-2 rounded-sm bg-current opacity-60" />
                {item}
              </div>
            )
          )}
        </div>
        {/* main */}
        <div className="col-span-12 p-4 sm:col-span-9">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <div className="h-3 w-24 rounded-full bg-foreground/20" />
              <div className="mt-1.5 h-2 w-32 rounded-full bg-foreground/10" />
            </div>
            <div className="h-7 w-20 rounded-md bg-brand-gradient" />
          </div>
          <div className="mb-4 grid grid-cols-3 gap-3">
            {[
              { l: "MRR", v: "$48.2k", d: "+12.4%" },
              { l: "Active users", v: "8,914", d: "+5.1%" },
              { l: "API calls", v: "2.4M", d: "+18%" },
            ].map((c) => (
              <div
                key={c.l}
                className="rounded-xl border border-border/50 bg-background/30 p-3"
              >
                <div className="text-[10px] text-foreground/45">{c.l}</div>
                <div className="mt-1 text-lg font-semibold">{c.v}</div>
                <div className="text-[10px] text-emerald-400">{c.d}</div>
              </div>
            ))}
          </div>
          {/* chart */}
          <div className="rounded-xl border border-border/50 bg-background/30 p-4">
            <div className="mb-3 flex items-center justify-between">
              <div className="h-2.5 w-20 rounded-full bg-foreground/20" />
              <div className="flex gap-2">
                <span className="h-2 w-2 rounded-full bg-[oklch(0.65_0.24_285)]" />
                <span className="text-[10px] text-foreground/45">Revenue</span>
              </div>
            </div>
            <MiniChart />
          </div>
        </div>
      </div>
    </div>
  );
}

function MiniChart() {
  const points = [
    8, 12, 9, 16, 14, 22, 18, 26, 24, 32, 28, 38, 34, 44, 40, 52,
  ];
  const max = Math.max(...points);
  const w = 520;
  const h = 120;
  const step = w / (points.length - 1);
  const line = points
    .map((p, i) => `${i * step},${h - (p / max) * h}`)
    .join(" ");
  const area = `0,${h} ${line} ${w},${h}`;

  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      className="h-28 w-full"
      preserveAspectRatio="none"
    >
      <defs>
        <linearGradient id="heroArea" x1="0" y1="0" x2="0" y2="1">
          <stop
            offset="0%"
            stopColor="oklch(0.65 0.24 285)"
            stopOpacity="0.45"
          />
          <stop
            offset="100%"
            stopColor="oklch(0.65 0.24 285)"
            stopOpacity="0"
          />
        </linearGradient>
        <linearGradient id="heroLine" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="oklch(0.65 0.24 285)" />
          <stop offset="50%" stopColor="oklch(0.7 0.22 330)" />
          <stop offset="100%" stopColor="oklch(0.72 0.2 355)" />
        </linearGradient>
      </defs>
      <polygon points={area} fill="url(#heroArea)" />
      <polyline
        points={line}
        fill="none"
        stroke="url(#heroLine)"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
