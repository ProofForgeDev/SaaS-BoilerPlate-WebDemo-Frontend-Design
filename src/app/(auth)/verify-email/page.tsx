"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { MailCheck, Loader2, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

export default function VerifyEmailPage() {
  const [code, setCode] = useState(["", "", "", "", "", ""]);
  const [loading, setLoading] = useState(false);
  const [verified, setVerified] = useState(false);

  useEffect(() => {
    // Autofocus first input
    const el = document.getElementById("otp-0") as HTMLInputElement | null;
    el?.focus();
  }, []);

  function setDigit(i: number, v: string) {
    if (!/^\d?$/.test(v)) return;
    const next = [...code];
    next[i] = v;
    setCode(next);
    if (v && i < 5) {
      const el = document.getElementById(`otp-${i + 1}`) as HTMLInputElement | null;
      el?.focus();
    }
  }

  async function onVerify(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    await new Promise((r) => setTimeout(r, 700));
    setLoading(false);
    setVerified(true);
    toast.success("Email verified! You can sign in.");
  }

  if (verified) {
    return (
      <div className="text-center">
        <div className="mx-auto mb-5 grid h-14 w-14 place-items-center rounded-2xl bg-emerald-500/15 text-emerald-400">
          <MailCheck className="h-7 w-7" />
        </div>
        <h1 className="text-2xl font-semibold tracking-tight">You&apos;re verified</h1>
        <p className="mt-2 text-sm text-foreground/55">
          Your email is confirmed. Welcome aboard.
        </p>
        <Button asChild className="mt-6 w-full">
          <Link href="/login">
            Continue to sign in <ArrowRight className="ml-2 h-4 w-4" />
          </Link>
        </Button>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-7 text-center">
        <div className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-brand-gradient-soft">
          <MailCheck className="h-7 w-7" />
        </div>
        <h1 className="text-2xl font-semibold tracking-tight">Check your inbox</h1>
        <p className="mt-2 text-sm text-foreground/55">
          We sent a 6-digit code to your email. Enter it below.
        </p>
      </div>

      <form onSubmit={onVerify} className="space-y-5">
        <div className="flex justify-center gap-2">
          {code.map((d, i) => (
            <Input
              key={i}
              id={`otp-${i}`}
              inputMode="numeric"
              maxLength={1}
              value={d}
              onChange={(e) => setDigit(i, e.target.value)}
              className="h-12 w-12 text-center text-lg font-semibold"
            />
          ))}
        </div>
        <Button type="submit" className="w-full" disabled={loading || code.some((c) => !c)}>
          {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
          Verify email
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-foreground/55">
        Didn&apos;t get it?{" "}
        <button className="font-medium text-foreground hover:underline" onClick={() => toast.info("Verification email re-sent (demo).")}>
          Resend
        </button>
      </p>
    </div>
  );
}
