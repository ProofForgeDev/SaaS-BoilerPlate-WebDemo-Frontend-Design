import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { Github, Twitter, Mail } from "lucide-react";

const FOOTER_LINKS = [
  {
    title: "Product",
    links: [
      { label: "Features", href: "#features" },
      { label: "Pricing", href: "#pricing" },
      { label: "Live demo", href: "/dashboard" },
      { label: "Changelog", href: "/#" },
    ],
  },
  {
    title: "Resources",
    links: [
      { label: "Documentation", href: "/#" },
      { label: "API reference", href: "/developers" },
      { label: "README", href: "/#" },
      { label: "Support", href: "/#" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About", href: "/#" },
      { label: "Blog", href: "/#" },
      { label: "License", href: "/#" },
      { label: "Contact", href: "/#" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Privacy", href: "/#" },
      { label: "Terms", href: "/#" },
      { label: "Refund policy", href: "/#" },
      { label: "DPA", href: "/#" },
    ],
  },
];

export function LandingFooter() {
  return (
    <footer className="relative border-t border-border/60 bg-background/40">
      <div className="mx-auto max-w-6xl px-4 py-14">
        <div className="grid gap-10 lg:grid-cols-6">
          <div className="lg:col-span-2">
            <Logo />
            <p className="mt-4 max-w-xs text-sm text-foreground/55">
              The premium Next.js SaaS boilerplate for founders who ship.
              Auth, billing, dashboard, teams — done.
            </p>
            <div className="mt-5 flex items-center gap-2">
              {[
                { icon: Twitter, label: "Twitter" },
                { icon: Github, label: "GitHub" },
                { icon: Mail, label: "Email" },
              ].map((s) => (
                <a
                  key={s.label}
                  href="#"
                  aria-label={s.label}
                  className="grid h-9 w-9 place-items-center rounded-lg border border-border/60 bg-background/40 text-foreground/60 transition-colors hover:bg-accent hover:text-foreground"
                >
                  <s.icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>
          {FOOTER_LINKS.map((col) => (
            <div key={col.title}>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-foreground/45">
                {col.title}
              </h4>
              <ul className="mt-4 space-y-2.5">
                {col.links.map((l) => (
                  <li key={l.label}>
                    <Link
                      href={l.href}
                      className="text-sm text-foreground/60 transition-colors hover:text-foreground"
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-border/50 pt-6 sm:flex-row">
          <p className="text-xs text-foreground/45">
            © {new Date().getFullYear()} Nebula. Built with Next.js, sold as a
            digital product.
          </p>
          <p className="text-xs text-foreground/45">
            MIT for personal use · Commercial license included
          </p>
        </div>
      </div>
    </footer>
  );
}
