import Link from "next/link";
import { ArrowLeft, Search, Home } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-4">
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute inset-0 grid-bg mask-fade-b opacity-40" />
        <div className="absolute left-1/2 top-1/3 h-72 w-[600px] -translate-x-1/2 rounded-full bg-brand-gradient-soft blur-[120px]" />
      </div>

      <div className="text-center">
        <div className="relative mx-auto mb-6 inline-block">
          <span className="text-gradient text-[120px] font-bold leading-none tracking-tighter sm:text-[160px]">
            404
          </span>
          <div className="absolute inset-0 -z-10 mx-auto h-32 w-32 rounded-full bg-brand-gradient-soft blur-3xl" />
        </div>

        <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">
          This page drifted into a nebula.
        </h1>
        <p className="mx-auto mt-2 max-w-md text-sm text-foreground/55">
          The page you&apos;re looking for doesn&apos;t exist or has been moved.
          Let&apos;s get you back on track.
        </p>

        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Button asChild className="group">
            <Link href="/dashboard">
              <Home className="mr-1.5 h-4 w-4" /> Back to dashboard
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/">
              <ArrowLeft className="mr-1.5 h-4 w-4" /> Back to home
            </Link>
          </Button>
        </div>

        <div className="mx-auto mt-12 flex max-w-md items-center gap-3 rounded-xl border border-border/60 bg-card/40 p-4 backdrop-blur">
          <div className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-brand-gradient-soft">
            <Search className="h-5 w-5" />
          </div>
          <div className="text-left">
            <p className="text-sm font-medium">Pro tip</p>
            <p className="text-xs text-foreground/55">
              Press{" "}
              <kbd className="rounded border border-border/60 bg-muted px-1.5 py-0.5 text-[10px] font-mono">
                ⌘K
              </kbd>{" "}
              anywhere in the dashboard to jump to any page.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
