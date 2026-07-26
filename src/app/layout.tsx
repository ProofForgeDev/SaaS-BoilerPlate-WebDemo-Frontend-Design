import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/providers";
import { Toaster as SonnerToaster } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Nebula — Premium Next.js SaaS Boilerplate",
    template: "%s · Nebula",
  },
  description:
    "Ship your SaaS in days, not weeks. Nebula is a production-ready Next.js 15 boilerplate with auth, billing, dashboard, teams, and a stunning UI. Built to be sold.",
  keywords: [
    "SaaS boilerplate",
    "Next.js boilerplate",
    "NextAuth",
    "Stripe",
    "Prisma",
    "shadcn/ui",
    "starter kit",
    "indie hacker",
  ],
  authors: [{ name: "Nebula" }],
  icons: {
    icon: "/icon.svg",
  },
  openGraph: {
    title: "Nebula — Premium Next.js SaaS Boilerplate",
    description:
      "Production-ready Next.js SaaS starter with auth, billing, dashboard & teams.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Nebula — Premium Next.js SaaS Boilerplate",
    description:
      "Production-ready Next.js SaaS starter with auth, billing, dashboard & teams.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning data-scroll-behavior="smooth">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        <Providers>
          {children}
          <SonnerToaster
            position="bottom-right"
            theme="dark"
            richColors
            closeButton
            toastOptions={{
              style: {
                backdropFilter: "blur(16px)",
              },
            }}
          />
          <Toaster />
        </Providers>
      </body>
    </html>
  );
}
