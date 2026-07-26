import { NextResponse } from "next/server";
import { z } from "zod";
import ZAI from "z-ai-web-dev-sdk";
import { getCurrentUser } from "@/lib/auth/session";
import { rateLimit } from "@/lib/rate-limit";

const SYSTEM_PROMPT = `You are Nebula's support assistant, embedded in a premium Next.js SaaS boilerplate. You help users with:

- **Authentication**: NextAuth v4, email/password, Google OAuth, email verification, password reset
- **Billing**: Stripe subscriptions (Free/Pro $29/Enterprise $99), checkout, customer portal, webhooks
- **Dashboard**: Overview with Recharts charts, activity feed, onboarding checklist
- **Projects**: Create, manage, link API keys per project
- **Team management**: Invite members, roles (owner/admin/member/viewer)
- **Developer API**: API keys, rate limiting, OpenAPI docs at /api/openapi
- **Settings**: Profile, security, API keys, notifications, appearance (accent colors), danger zone
- **Integrations**: Stripe, Resend, Slack, GitHub, Sentry, etc. (mock connections)
- **Keyboard shortcuts**: ⌘K (command palette), g+letter (navigation), ? (shortcuts overlay)

Be concise, friendly, and helpful. Use Markdown formatting (bold, lists, code blocks) when useful. Keep responses under 150 words unless the user asks for detail. If you don't know something specific about the user's account, tell them where to find it in the dashboard.

Demo account: demo@nebula.dev / demo1234`;

const chatSchema = z.object({
  message: z.string().min(1).max(1000),
  history: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string(),
      })
    )
    .max(20)
    .optional()
    .default([]),
});

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Rate limit: 20 chat messages per minute per user (LLM calls are expensive)
  const CHAT_LIMIT = 20;
  const chatBucket = rateLimit(`chat-llm:${user.id}`, CHAT_LIMIT, 60_000);
  if (!chatBucket.success) {
    return NextResponse.json(
      {
        response:
          "I'm getting a lot of questions right now! Please wait a minute and try again. ⏱️",
        rateLimited: true,
      },
      {
        status: 200,
        headers: {
          "X-RateLimit-Limit": String(CHAT_LIMIT),
          "X-RateLimit-Remaining": String(chatBucket.remaining),
          "Retry-After": String(
            Math.max(1, Math.ceil((chatBucket.reset - Date.now()) / 1000))
          ),
        },
      }
    );
  }

  const body = await req.json().catch(() => ({}));
  const parsed = chatSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 }
    );
  }

  const { message, history } = parsed.data;

  try {
    const zai = await ZAI.create();

    const messages = [
      { role: "assistant" as const, content: SYSTEM_PROMPT },
      ...history.map((h) => ({
        role: h.role as "user" | "assistant",
        content: h.content,
      })),
      { role: "user" as const, content: message },
    ];

    const completion = await zai.chat.completions.create({
      messages,
      thinking: { type: "disabled" },
    });

    const response =
      completion.choices[0]?.message?.content ??
      "Sorry, I couldn't generate a response. Please try again.";

    return NextResponse.json({ response });
  } catch (error) {
    console.error("[chat] LLM error:", error);
    return NextResponse.json(
      {
        response:
          "I'm having trouble connecting right now. Please try again in a moment, or email support@nebula.dev.",
      },
      { status: 200 } // Return 200 with fallback message so the UI doesn't error
    );
  }
}
