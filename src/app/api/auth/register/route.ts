import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { hashPassword } from "@/lib/auth/password";
import { logActivity } from "@/lib/auth/session";

const schema = z.object({
  name: z.string().min(1).max(80),
  email: z.string().email().toLowerCase().trim(),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid input" },
        { status: 400 }
      );
    }

    const { name, email, password } = parsed.data;

    const existing = await db.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json(
        { error: "An account with that email already exists." },
        { status: 409 }
      );
    }

    const user = await db.user.create({
      data: {
        email,
        name,
        passwordHash: hashPassword(password),
        subscription: {
          create: {
            plan: "free",
            status: "active",
            currentPeriodStart: new Date(),
            currentPeriodEnd: new Date(Date.now() + 1000 * 60 * 60 * 24 * 365),
          },
        },
      },
    });

    await logActivity({ userId: user.id, action: "user.registered", ip: req.headers.get("x-forwarded-for") ?? undefined });

    return NextResponse.json({ ok: true, userId: user.id });
  } catch (e) {
    console.error("[register]", e);
    return NextResponse.json({ error: "Something went wrong." }, { status: 500 });
  }
}
