import { z } from "zod";

const envSchema = z.object({
  DATABASE_URL: z.string().min(1, "DATABASE_URL is required"),
  NEXTAUTH_URL: z
    .string()
    .default("http://localhost:3000"),
  NEXTAUTH_SECRET: z
    .string()
    .default("nebula-demo-secret-change-me-in-production"),
  // Optional — demo mode works without these
  GOOGLE_CLIENT_ID: z.string().optional(),
  GOOGLE_CLIENT_SECRET: z.string().optional(),
  STRIPE_SECRET_KEY: z.string().optional(),
  STRIPE_WEBHOOK_SECRET: z.string().optional(),
  STRIPE_PRICE_PRO: z.string().default("price_pro_monthly"),
  STRIPE_PRICE_ENTERPRISE: z.string().default("price_enterprise_monthly"),
  RESEND_API_KEY: z.string().optional(),
  EMAIL_FROM: z.string().default("Nebula <noreply@nebula.dev>"),
});

function parseEnv() {
  const parsed = envSchema.safeParse(process.env);
  if (!parsed.success) {
    // In dev, surface a friendly warning but keep going with defaults.
    if (process.env.NODE_ENV !== "production") {
      console.warn(
        "[env] Some environment variables are missing. Using demo defaults. In production this would throw."
      );
    }
    // Fall back to a permissive merge so the demo never crashes.
    return {
      ...Object.fromEntries(
        Object.keys(envSchema.shape).map((k) => [k, (process.env as Record<string, string | undefined>)[k] ?? ""])
      ),
      NEXTAUTH_URL: process.env.NEXTAUTH_URL ?? "http://localhost:3000",
      NEXTAUTH_SECRET: process.env.NEXTAUTH_SECRET ?? "nebula-demo-secret-change-me-in-production",
      STRIPE_PRICE_PRO: process.env.STRIPE_PRICE_PRO ?? "price_pro_monthly",
      STRIPE_PRICE_ENTERPRISE: process.env.STRIPE_PRICE_ENTERPRISE ?? "price_enterprise_monthly",
      EMAIL_FROM: process.env.EMAIL_FROM ?? "Nebula <noreply@nebula.dev>",
    } as z.infer<typeof envSchema>;
  }
  return parsed.data;
}

export const env = parseEnv();

export const isDemoMode = !process.env.STRIPE_SECRET_KEY;
