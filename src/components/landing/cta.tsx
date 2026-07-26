"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Check } from "lucide-react";
import { Button } from "@/components/ui/button";

export function LandingCTA() {
  return (
    <section className="relative py-20 sm:py-28">
      <div className="mx-auto max-w-5xl px-4">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.5 }}
          className="relative overflow-hidden rounded-3xl border border-border/60 p-8 sm:p-14"
        >
          <div className="absolute inset-0 -z-10 bg-brand-gradient opacity-90" />
          <div className="absolute inset-0 -z-10 dot-bg opacity-30" />
          <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-white/20 blur-3xl" />

          <div className="relative mx-auto max-w-2xl text-center text-white">
            <h2 className="text-balance text-3xl font-semibold tracking-tight sm:text-5xl">
              Stop scaffolding. Start shipping.
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-pretty text-white/85">
              Join 1,200+ founders who bought back their time. Auth, billing,
              dashboard, teams — done. $149 once, yours forever.
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Button
                size="lg"
                asChild
                className="group w-full bg-white text-foreground hover:bg-white/90 sm:w-auto"
              >
                <Link href="/register">
                  Buy Nebula — $149
                  <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </Link>
              </Button>
              <Button
                size="lg"
                variant="outline"
                asChild
                className="w-full border-white/40 bg-white/10 text-white hover:bg-white/20 hover:text-white sm:w-auto"
              >
                <Link href="/dashboard">Try the live demo</Link>
              </Button>
            </div>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-white/80">
              <span className="inline-flex items-center gap-1.5">
                <Check className="h-3.5 w-3.5" /> 14-day refund
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Check className="h-3.5 w-3.5" /> Lifetime updates
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Check className="h-3.5 w-3.5" /> Commercial license
              </span>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
