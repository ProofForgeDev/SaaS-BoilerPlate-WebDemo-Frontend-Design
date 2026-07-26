"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";
import { toast } from "sonner";
import { Mail, Lock, ArrowRight, Loader2, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { DEMO_EMAIL, DEMO_PASSWORD } from "@/lib/auth";

export default function LoginPage() {
  const router = useRouter();
  const params = useSearchParams();
  const [loading, setLoading] = useState<null | "password" | "google" | "demo">(null);
  const [form, setForm] = useState({ email: "", password: "" });

  const callbackUrl = params.get("callbackUrl") ?? "/dashboard";

  async function onPassword(e: React.FormEvent) {
    e.preventDefault();
    setLoading("password");
    const res = await signIn("credentials", {
      email: form.email,
      password: form.password,
      redirect: false,
    });
    setLoading(null);
    if (res?.error) {
      toast.error("Invalid email or password.");
      return;
    }
    toast.success("Welcome back!");
    router.push(callbackUrl);
    router.refresh();
  }

  async function onGoogle() {
    setLoading("google");
    const res = await signIn("credentials", {
      provider: "google",
      email: "founder@gmail.com",
      redirect: false,
    });
    setLoading(null);
    if (res?.error) {
      toast.error("Google sign-in failed.");
      return;
    }
    toast.success("Signed in with Google (demo).");
    router.push(callbackUrl);
    router.refresh();
  }

  async function onDemo() {
    setLoading("demo");
    const res = await signIn("credentials", {
      email: DEMO_EMAIL,
      password: DEMO_PASSWORD,
      redirect: false,
    });
    setLoading(null);
    if (res?.error) {
      toast.error("Demo sign-in failed.");
      return;
    }
    toast.success("Signed in to the live demo.");
    router.push(callbackUrl);
    router.refresh();
  }

  return (
    <div>
      <div className="mb-7">
        <h1 className="text-2xl font-semibold tracking-tight">Welcome back</h1>
        <p className="mt-1.5 text-sm text-foreground/55">
          Sign in to your Nebula account.
        </p>
      </div>

      <Button
        type="button"
        variant="outline"
        className="w-full border-border/60 bg-background/40"
        onClick={onGoogle}
        disabled={!!loading}
      >
        {loading === "google" ? (
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        ) : (
          <GoogleIcon className="mr-2 h-4 w-4" />
        )}
        Continue with Google
      </Button>

      <div className="my-5 flex items-center gap-3">
        <div className="h-px flex-1 bg-border/60" />
        <span className="text-xs text-foreground/40">or</span>
        <div className="h-px flex-1 bg-border/60" />
      </div>

      <form onSubmit={onPassword} className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="email">Email</Label>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foreground/40" />
            <Input
              id="email"
              type="email"
              required
              autoComplete="email"
              placeholder="you@company.com"
              className="pl-9"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </div>
        </div>
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <Label htmlFor="password">Password</Label>
            <Link
              href="/forgot-password"
              className="text-xs text-foreground/55 hover:text-foreground"
            >
              Forgot?
            </Link>
          </div>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foreground/40" />
            <Input
              id="password"
              type="password"
              required
              autoComplete="current-password"
              placeholder="••••••••"
              className="pl-9"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
            />
          </div>
        </div>

        <Button type="submit" className="w-full" disabled={!!loading}>
          {loading === "password" ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <ArrowRight className="mr-2 h-4 w-4" />
          )}
          Sign in
        </Button>
      </form>

      <button
        onClick={onDemo}
        disabled={!!loading}
        className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg border border-dashed border-border/60 bg-brand-gradient-soft px-4 py-2.5 text-sm font-medium transition-colors hover:border-border disabled:opacity-50"
      >
        {loading === "demo" ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <Sparkles className="h-4 w-4" />
        )}
        Try the live demo account
      </button>

      <p className="mt-6 text-center text-sm text-foreground/55">
        Don&apos;t have an account?{" "}
        <Link href="/register" className="font-medium text-foreground hover:underline">
          Create one
        </Link>
      </p>

      <p className="mt-3 rounded-md bg-muted/40 px-3 py-2 text-center text-[11px] text-foreground/45">
        Demo: <span className="font-mono">{DEMO_EMAIL}</span> /{" "}
        <span className="font-mono">{DEMO_PASSWORD}</span>
      </p>
    </div>
  );
}

function GoogleIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
  );
}
