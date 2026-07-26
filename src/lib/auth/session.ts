import "next-auth";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import type { Subscription, User } from "@prisma/client";

export type SessionUser = {
  id: string;
  email: string;
  name?: string | null;
  image?: string | null;
  role?: string;
  plan?: string;
};

export async function getSession() {
  return getServerSession(authOptions);
}

export async function getCurrentUser(): Promise<SessionUser | null> {
  const session = await getSession();
  if (!session?.user) return null;
  return session.user as SessionUser;
}

export async function requireUser(): Promise<SessionUser> {
  const user = await getCurrentUser();
  if (!user) throw new Error("UNAUTHORIZED");
  return user;
}

export async function getCurrentUserWithSubscription(): Promise<
  (User & { subscription: Subscription | null }) | null
> {
  const sessionUser = await getCurrentUser();
  if (!sessionUser) return null;
  return db.user.findUnique({
    where: { id: sessionUser.id },
    include: { subscription: true },
  });
}

export async function logActivity(opts: {
  userId?: string;
  teamId?: string;
  action: string;
  target?: string;
  metadata?: Record<string, unknown>;
  ip?: string;
}) {
  try {
    await db.activityLog.create({
      data: {
        userId: opts.userId ?? null,
        teamId: opts.teamId ?? null,
        action: opts.action,
        target: opts.target ?? null,
        metadata: opts.metadata ? JSON.stringify(opts.metadata) : null,
        ip: opts.ip ?? null,
      },
    });
  } catch {
    // never let logging break a request
  }
}
