"use client";

import { useState, useEffect } from "react";
import { Sparkles, X, Zap } from "lucide-react";
import { useLocalStorage } from "@/lib/hooks/use-local-storage";
import { cn } from "@/lib/utils";

export function DemoBanner() {
  const [dismissed, setDismissed] = useLocalStorage("nebula-demo-banner-dismissed", false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    Promise.resolve().then(() => setMounted(true));
  }, []);

  if (!mounted || dismissed) return null;

  return (
    <div className="relative border-b border-amber-500/20 bg-amber-500/10 px-4 py-2">
      <div className="mx-auto flex max-w-7xl items-center gap-2 text-xs">
        <div className="flex items-center gap-1.5 text-amber-400">
          <Sparkles className="h-3.5 w-3.5" />
          <span className="font-medium">Demo mode</span>
        </div>
        <span className="text-foreground/55">
          Billing, emails, and webhooks are mocked. Sign in with{" "}
          <code className="rounded bg-muted/60 px-1 py-0.5 font-mono text-[11px]">
            demo@nebula.dev
          </code>{" "}
          /{" "}
          <code className="rounded bg-muted/60 px-1 py-0.5 font-mono text-[11px]">
            demo1234
          </code>
        </span>
        <button
          onClick={() => setDismissed(true)}
          aria-label="Dismiss"
          className="ml-auto grid h-5 w-5 place-items-center rounded text-foreground/40 transition-colors hover:bg-amber-500/20 hover:text-foreground"
        >
          <X className="h-3 w-3" />
        </button>
      </div>
    </div>
  );
}
