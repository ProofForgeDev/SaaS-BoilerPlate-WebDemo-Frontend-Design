import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { ThemeToggle } from "@/components/brand/theme-toggle";
import { ShieldCheck, Zap, Users } from "lucide-react";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="relative flex min-h-screen flex-col lg:flex-row">
      {/* Brand panel */}
      <div className="relative hidden overflow-hidden lg:block lg:w-1/2">
        <div className="absolute inset-0 bg-brand-gradient" />
        <div className="absolute inset-0 dot-bg opacity-25" />
        <div className="absolute -left-20 top-1/4 h-72 w-72 rounded-full bg-white/20 blur-3xl" />
        <div className="absolute right-0 bottom-0 h-80 w-80 rounded-full bg-[oklch(0.7_0.2_360/0.4)] blur-3xl" />

        <div className="relative flex h-full flex-col justify-between p-12 text-white">
          <Link href="/">
            <Logo />
          </Link>

          <div className="max-w-md">
            <h2 className="text-balance text-3xl font-semibold leading-tight">
              The head start your SaaS deserved.
            </h2>
            <p className="mt-3 text-white/80">
              Auth, billing, dashboard, teams — wired and polished. Sign in to
              explore the live demo.
            </p>

            <div className="mt-8 space-y-3">
              {[
                { icon: ShieldCheck, t: "NextAuth v5 with email + Google" },
                { icon: Zap, t: "Stripe billing out of the box" },
                { icon: Users, t: "Team management with roles" },
              ].map((f) => (
                <div key={f.t} className="flex items-center gap-3 text-sm text-white/90">
                  <span className="grid h-8 w-8 place-items-center rounded-lg bg-white/15 backdrop-blur">
                    <f.icon className="h-4 w-4" />
                  </span>
                  {f.t}
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-white/20 bg-white/10 p-5 backdrop-blur">
            <div className="flex gap-0.5">
              {Array.from({ length: 5 }).map((_, i) => (
                <span key={i} className="text-amber-300">
                  ★
                </span>
              ))}
            </div>
            <p className="mt-2 text-sm text-white/90">
              “I shipped my SaaS in a weekend. Worth every penny.”
            </p>
            <p className="mt-2 text-xs text-white/70">— Maya Chen, Founder</p>
          </div>
        </div>
      </div>

      {/* Form panel */}
      <div className="relative flex flex-1 flex-col">
        <div className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute right-0 top-0 h-72 w-72 rounded-full bg-brand-gradient-soft blur-[100px]" />
        </div>
        <div className="flex items-center justify-between p-6">
          <Link href="/" className="lg:hidden">
            <Logo />
          </Link>
          <div className="ml-auto">
            <ThemeToggle />
          </div>
        </div>
        <div className="flex flex-1 items-center justify-center px-4 pb-10">
          <div className="w-full max-w-sm">{children}</div>
        </div>
      </div>
    </div>
  );
}
