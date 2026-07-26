export const PLANS = [
  {
    id: "free",
    name: "Free",
    price: 0,
    yearly: 0,
    period: "forever",
    description: "For tinkering and side projects.",
    cta: "Start for free",
    highlight: false,
    stripePriceId: null,
    features: [
      "1 project",
      "10K API requests / mo",
      "Community support",
      "Basic analytics",
      "1 team member",
    ],
    limits: { projects: 1, apiRequests: 10000, seats: 1 },
  },
  {
    id: "pro",
    name: "Pro",
    price: 29,
    yearly: 290,
    period: "/mo",
    description: "For founders shipping fast.",
    cta: "Start 14-day trial",
    highlight: true,
    stripePriceId: "price_pro_monthly",
    features: [
      "Unlimited projects",
      "1M API requests / mo",
      "Priority email support",
      "Advanced analytics + exports",
      "10 team members",
      "Custom domains",
      "API keys & webhooks",
    ],
    limits: { projects: -1, apiRequests: 1000000, seats: 10 },
  },
  {
    id: "enterprise",
    name: "Enterprise",
    price: 99,
    yearly: 990,
    period: "/mo",
    description: "For teams scaling safely.",
    cta: "Contact sales",
    highlight: false,
    stripePriceId: "price_enterprise_monthly",
    features: [
      "Everything in Pro",
      "Unlimited API requests",
      "SSO / SAML & SCIM",
      "Dedicated support + SLA",
      "Unlimited seats",
      "Audit logs & DPA",
      "On-prem option",
    ],
    limits: { projects: -1, apiRequests: -1, seats: -1 },
  },
] as const;

export const NAV_LINKS = [
  { label: "Features", href: "#features" },
  { label: "Pricing", href: "#pricing" },
  { label: "Testimonials", href: "#testimonials" },
  { label: "FAQ", href: "#faq" },
];

export const FEATURES = [
  {
    icon: "ShieldCheck",
    title: "Auth, done right",
    desc: "Email/password + Google OAuth, email verification, password reset, protected-route middleware — all wired with NextAuth v5.",
    points: ["NextAuth v5", "Email verification", "Password reset", "Role-based access"],
  },
  {
    icon: "CreditCard",
    title: "Stripe billing built-in",
    desc: "Subscriptions, checkout, customer portal, webhook handling, and usage-based metering. Free tier with hard limits.",
    points: ["Checkout & portal", "Webhook handler", "Usage metering", "Tiered limits"],
  },
  {
    icon: "LayoutDashboard",
    title: "Dashboard that slaps",
    desc: "Collapsible sidebar, stats cards, Recharts visualizations, activity log, and a settings hub with tabs.",
    points: ["Recharts charts", "Collapsible nav", "Activity log", "Settings hub"],
  },
  {
    icon: "Users",
    title: "Teams & roles",
    desc: "Invite members, assign owner/admin/member/viewer roles, and scope resources per team.",
    points: ["Invitations", "Granular roles", "Team billing", "Member management"],
  },
  {
    icon: "KeyRound",
    title: "Developer API",
    desc: "API key generation, in-memory rate limiting, and auto-generated OpenAPI docs so your customers can integrate fast.",
    points: ["API keys", "Rate limiting", "OpenAPI docs", "REST routes"],
  },
  {
    icon: "Sparkles",
    title: "$149 of polish",
    desc: "Dark-mode-first, glassmorphism, gradient accents, page transitions, skeletons, and Sonner toasts. Looks expensive.",
    points: ["Dark-first theme", "Glassmorphism", "Page transitions", "Sonner toasts"],
  },
];

export const TESTIMONIALS = [
  {
    quote:
      "I shipped my SaaS in a weekend. The billing + auth alone would've taken me three weeks. Worth every penny.",
    name: "Maya Chen",
    role: "Founder, Driftboard",
    avatar: "MC",
  },
  {
    quote:
      "The dashboard is gorgeous out of the box. My users literally complimented the UI on day one.",
    name: "Tomás Rivera",
    role: "Indie hacker, Pinpoint",
    avatar: "TR",
  },
  {
    quote:
      "Best boilerplate I've bought. Clean code, great docs, and the Stripe webhooks just worked.",
    name: "Priya Nair",
    role: "CTO, Loopcrm",
    avatar: "PN",
  },
  {
    quote:
      "The OpenAPI docs page alone saved me a sprint. Customers integrated in an afternoon.",
    name: "Jonas Weber",
    role: "Eng lead, Flowmetrics",
    avatar: "JW",
  },
  {
    quote:
      "Dark mode by default and glassmorphism that doesn't look gimmicky. Finally a kit with taste.",
    name: "Aisha Bello",
    role: "Designer-turned-founder",
    avatar: "AB",
  },
  {
    quote:
      "We replaced two weeks of scaffolding with an afternoon. The team management is battle-ready.",
    name: "Dmitri Volkov",
    role: "PM, Stackline",
    avatar: "DV",
  },
];

export const FAQS = [
  {
    q: "What exactly do I get?",
    a: "The full source code: auth (NextAuth v5), Stripe billing, dashboard with charts, teams, API layer with OpenAPI docs, Prisma schema, middleware, env validation, Docker, CI/CD, and a README. Plus dark-first glassmorphism UI you'd be proud to ship.",
  },
  {
    q: "What's the license?",
    a: "Personal license lets you build unlimited projects you own. Commercial license (included) lets you sell products built on top of the boilerplate. You may not resell the boilerplate itself.",
  },
  {
    q: "Do I need a production database?",
    a: "It ships with SQLite for instant local dev. Flip one env var to PostgreSQL for production. The Prisma schema works for both.",
  },
  {
    q: "Does Stripe actually work?",
    a: "Yes. Stripe Checkout, the customer portal, and webhook handling are fully implemented. Add your test keys and you're charging cards in minutes.",
  },
  {
    q: "Is there support?",
    a: "You get 6 months of email support and all future updates. The codebase is clean enough that most answers are a quick read away.",
  },
  {
    q: "Refunds?",
    a: "14-day no-questions-asked refund. If it doesn't save you time, I don't want your money.",
  },
];

export const STATS = [
  { value: "1,200+", label: "Founders shipping" },
  { value: "40k+", label: "Hours saved" },
  { value: "4.9/5", label: "Avg. rating" },
  { value: "<2min", label: "To first run" },
];
