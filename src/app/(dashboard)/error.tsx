"use client";

import Link from "next/link";
import { useEffect } from "react";
import { AlertTriangle, RotateCcw, Home } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[dashboard error]", error);
  }, [error]);

  return (
    <div className="relative flex min-h-[60vh] flex-col items-center justify-center overflow-hidden px-4">
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute left-1/2 top-1/2 h-72 w-[500px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-red-500/10 blur-[100px]" />
      </div>

      <div className="text-center">
        <div className="mx-auto mb-5 grid h-14 w-14 place-items-center rounded-2xl bg-red-500/15 text-red-400">
          <AlertTriangle className="h-7 w-7" />
        </div>
        <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">
          Something went wrong
        </h1>
        <p className="mx-auto mt-2 max-w-md text-sm text-foreground/55">
          An unexpected error occurred. Try again, or head back to safety.
        </p>
        {error.digest && (
          <p className="mt-3 font-mono text-[11px] text-foreground/35">
            Error ID: {error.digest}
          </p>
        )}
        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Button onClick={reset} className="group">
            <RotateCcw className="mr-1.5 h-4 w-4 transition-transform group-hover:-rotate-180" />
            Try again
          </Button>
          <Button asChild variant="outline">
            <Link href="/dashboard">
              <Home className="mr-1.5 h-4 w-4" /> Back to dashboard
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
