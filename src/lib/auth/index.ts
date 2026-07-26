import type { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { db } from "@/lib/db";
import { hashPassword, verifyPassword } from "@/lib/auth/password";
import { env } from "@/lib/env";

const DEMO_EMAIL = "demo@nebula.dev";
const DEMO_PASSWORD = "demo1234";

async function ensureDemoUser() {
  let user = await db.user.findUnique({ where: { email: DEMO_EMAIL } });
  if (!user) {
    user = await db.user.create({
      data: {
        email: DEMO_EMAIL,
        name: "Demo Founder",
        passwordHash: hashPassword(DEMO_PASSWORD),
        emailVerified: new Date(),
        role: "admin",
        subscription: {
          create: {
            plan: "pro",
            status: "active",
            stripeCustomerId: "cus_demo_nebula",
            stripeSubscriptionId: "sub_demo_nebula",
            currentPeriodStart: new Date(),
            currentPeriodEnd: new Date(Date.now() + 1000 * 60 * 60 * 24 * 30),
          },
        },
      },
    });
  }
  return user;
}

export const authOptions: NextAuthOptions = {
  session: { strategy: "jwt", maxAge: 30 * 24 * 60 * 60 },
  secret: env.NEXTAUTH_SECRET,
  pages: {
    signIn: "/login",
    error: "/login",
    verifyRequest: "/verify-email",
  },
  providers: [
    CredentialsProvider({
      id: "credentials",
      name: "Email & Password",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
        provider: { label: "Provider", type: "text" },
      },
      async authorize(credentials) {
        if (!credentials?.email) return null;
        const email = credentials.email.toLowerCase().trim();

        // Mock Google sign-in (no real OAuth keys configured)
        if (credentials.provider === "google") {
          const googleEmail = "founder@gmail.com";
          let user = await db.user.findUnique({ where: { email: googleEmail } });
          if (!user) {
            user = await db.user.create({
              data: {
                email: googleEmail,
                name: "Google Founder",
                emailVerified: new Date(),
                image: null,
                subscription: {
                  create: {
                    plan: "pro",
                    status: "active",
                    currentPeriodStart: new Date(),
                    currentPeriodEnd: new Date(Date.now() + 1000 * 60 * 60 * 24 * 30),
                  },
                },
              },
            });
          }
          return { id: user.id, email: user.email, name: user.name, role: user.role };
        }

        // Demo account — always available for instant dashboard access
        if (email === DEMO_EMAIL && credentials.password === DEMO_PASSWORD) {
          const user = await ensureDemoUser();
          return { id: user.id, email: user.email, name: user.name, role: user.role };
        }

        const user = await db.user.findUnique({ where: { email } });
        if (!user || !user.passwordHash) return null;
        if (!verifyPassword(credentials.password, user.passwordHash)) return null;
        return { id: user.id, email: user.email, name: user.name, role: user.role };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = (user as { id: string }).id;
        token.role = (user as { role?: string }).role ?? "user";
      }
      // keep plan fresh
      if (token.id) {
        const sub = await db.subscription.findUnique({ where: { userId: token.id } });
        token.plan = sub?.plan ?? "free";
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as { id?: string }).id = token.id as string;
        (session.user as { role?: string }).role = token.role as string;
        (session.user as { plan?: string }).plan = token.plan as string;
      }
      return session;
    },
  },
};

export { DEMO_EMAIL, DEMO_PASSWORD };
