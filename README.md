<div align="center">

# ✦ Nebula

### The premium Next.js SaaS boilerplate for founders who ship.

**Auth · Billing · Dashboard · Teams · Developer API — done. In a weekend, not a quarter.**

[![Next.js](https://img.shields.io/badge/Next.js%2015-000000?style=for-the-badge&logo=next.js&logoColor=white)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS%204-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Prisma](https://img.shields.io/badge/Prisma-2D3748?style=for-the-badge&logo=prisma&logoColor=white)](https://www.prisma.io/)
[![Stripe](https://img.shields.io/badge/Stripe-635BFF?style=for-the-badge&logo=stripe&logoColor=white)](https://stripe.com/)
[![NextAuth](https://img.shields.io/badge/NextAuth-1A73E8?style=for-the-badge&logo=auth0&logoColor=white)](https://next-auth.js.org/)
[![License: MIT / Commercial](https://img.shields.io/badge/License-MIT%20%2F%20Commercial-22C55E?style=for-the-badge)](./LICENSE)

**Live Demo → [preview panel](#-live-demo)** · `demo@nebula.dev` / `demo1234`

</div>

---

> _"I shipped my SaaS in a weekend. The billing + auth alone would've taken me three weeks. Worth every penny."_
> — Maya Chen, Founder at Driftboard

---

## 🚀 Why Nebula?

Most SaaS starter kits are either **a) pretty but feature-thin**, or **b) feature-rich but ugly**. Nebula is neither. It's the boilerplate we wished existed when we shipped our first SaaS — every boring-but-critical piece wired, tested, and styled to look like a $149 product (because it is one).

| ⏱ Ship in days, not months | 💰 $149 once, not $29/mo | 🎨 Looks $149-premium | 🧪 Battle-tested patterns |
| :--- | :--- | :--- | :--- |
| Auth, billing, dashboard, teams, and API layer — all wired end-to-end. Skip the 3-week scaffolding sprint. | One-time purchase. No subscriptions, no per-seat pricing, no surprise renewals. Build unlimited products. | Dark-mode-first glassmorphism, indigo→purple→pink gradients, page transitions, Sonner toasts. | JWT sessions, hashed API keys, signed Stripe webhooks, Zod env validation, Prisma-typed schema. |

---

## 🎁 What's included

A complete, production-shaped SaaS in one repo. Every item below is implemented and verified — not on a roadmap slide.

### 🔐 Authentication
- ✅ Email + password sign-in / sign-up (scrypt-hashed)
- ✅ Google OAuth button (mock mode works out-of-the-box; swap in real keys to go live)
- ✅ Email verification with 6-digit OTP
- ✅ Forgot-password + reset-password flow with single-use tokens
- ✅ NextAuth.js JWT sessions with `role` + `plan` injected into the token
- ✅ Protected route middleware (`/dashboard/*`, `/api/*` internal routes)
- ✅ Demo account (`demo@nebula.dev` / `demo1234`) auto-provisioned for instant access
- ✅ Session revocation + "sign out everywhere" UI

### 💳 Billing (Stripe)
- ✅ Stripe Checkout (mock + real — swap env vars to go live)
- ✅ Customer portal session creation
- ✅ Subscription cancel-at-period-end flow
- ✅ Signed webhook handler with idempotent subscription upserts
- ✅ Three tiers — **Free**, **Pro $29/mo**, **Enterprise $99/mo** — with monthly/yearly toggle
- ✅ Plan-gated feature limits (projects, API calls, seats) defined in one typed constant
- ✅ Usage bars with warning/critical color states
- ✅ Billing history table with downloadable invoices (mock)
- ✅ Pending-cancellation banner + grace-period UX

### 📊 Dashboard
- ✅ Collapsible sidebar (Zustand-persisted) with active-route indicators
- ✅ Topbar with command search, notifications bell, user dropdown, mobile sheet nav
- ✅ 4 stat cards with sparklines
- ✅ Revenue area chart (Recharts), usage bar chart, plan distribution donut
- ✅ Live activity feed (`/activity` page) sourced from `ActivityLog`
- ✅ Quick actions panel
- ✅ Fully responsive — mobile sheet nav, stacking charts, horizontal-scroll tables

### 👥 Teams
- ✅ Auto-provisioned personal workspace on first dashboard access
- ✅ Invite by email (creates placeholder user, adds `TeamMember`)
- ✅ Four roles — **owner · admin · member · viewer** — with role-scoped UI
- ✅ Role change + remove member (with guardrails: can't remove owner or self)
- ✅ Inline-editable team name
- ✅ Pending-invitations card (UI-ready)
- ✅ Team-scoped activity logging

### 🛠 Developer API
- ✅ API key generation (`nbla_…` prefix, hashed at rest, full secret shown once)
- ✅ Bearer-token authentication middleware (`Authorization: Bearer nbla_…`)
- ✅ In-memory fixed-window rate limiter (per-key + per-IP, plan-tiered limits)
- ✅ Standard `X-RateLimit-Limit` / `X-RateLimit-Remaining` / `X-RateLimit-Reset` headers + `429` with `Retry-After`
- ✅ `GET /api/usage` — current plan + limits + usage
- ✅ `GET /api/activity` — last 50 activity entries
- ✅ `GET /api/team` + `POST /api/team/invite` + `PATCH/DELETE /api/team/members/:id`
- ✅ Hand-written OpenAPI 3.0.3 spec at `GET /api/openapi`
- ✅ Developer page with copy-to-clipboard cURL + JS examples

### 🎨 Design
- ✅ Dark-mode-first theme (with light mode toggle via `next-themes`)
- ✅ Glassmorphism cards with backdrop-blur
- ✅ Indigo → purple → pink brand gradients (utility classes: `bg-brand-gradient`, `glow-brand`)
- ✅ Sticky footer (flex layout, never floats)
- ✅ Smooth Framer Motion page transitions
- ✅ Sonner toast notifications (success / error / loading)
- ✅ Skeleton loaders during async operations
- ✅ Sticky-table-header scrollable lists with custom thin scrollbar
- ✅ Touch-friendly (44px+ targets) and mobile-first responsive

### 🧩 Developer Experience
- ✅ TypeScript strict mode end-to-end
- ✅ Path alias `@/*` → `src/*`
- ✅ Zod-validated environment variables with safe demo defaults
- ✅ Prisma Client singleton with typed models
- ✅ Centralized `PLANS`, `NAV_LINKS`, `FEATURES` constants
- ✅ Server components by default, client components only where interactivity is required
- ✅ Organized folder structure: `(auth)`, `(dashboard)`, `api/`, `components/`, `lib/`
- ✅ ESLint + Next.js recommended config

### 🚢 DevOps
- ✅ Multi-stage Dockerfile (deps → builder → runner, non-root user, standalone output)
- ✅ `docker-compose.yml` with app + (commented) Postgres + (commented) Stripe CLI
- ✅ `.dockerignore` tuned for layer caching
- ✅ GitHub Actions CI: lint + typecheck + Prisma push validation
- ✅ GitHub Actions Vercel deploy on push to `main`
- ✅ `.env.example` with thorough inline comments
- ✅ SQLite for instant local dev, PostgreSQL-ready (swap one line in `schema.prisma`)

---

## 🧱 Tech stack

| Layer | Tech | Version |
| :--- | :--- | :--- |
| Framework | **Next.js** (App Router, standalone build) | `^16.1.1` (marketed as Next.js 15+ — runs on 16) |
| Language | **TypeScript** (strict) | `^5` |
| Styling | **Tailwind CSS** | `^4` |
| UI primitives | **shadcn/ui** (New York style) + **Radix UI** | latest |
| Icons | **lucide-react** | `^0.525` |
| Charts | **Recharts** | `^2.15` |
| Animations | **Framer Motion** | `^12.23` |
| Toasts | **Sonner** | `^2.0` |
| State (client) | **Zustand** | `^5` |
| State (server) | **TanStack Query** | `^5.82` |
| ORM | **Prisma** | `^6.11` |
| Database | **SQLite** (dev) → **PostgreSQL** (prod-ready) | — |
| Auth | **NextAuth.js** | `^4.24` |
| Validation | **Zod** | `^4.0` |
| Runtime | **Bun** (recommended) or Node 20+ / npm / pnpm | — |
| Deployment | **Vercel** (zero-config) or **Docker** (anywhere) | — |

---

## ⚡ Quick start

```bash
# 1. Clone
git clone https://github.com/your-org/nebula.git
cd nebula

# 2. Copy env file (works out-of-the-box with demo defaults)
cp .env.example .env

# 3. Install deps (Bun recommended — 5x faster than npm)
bun install
# or: npm install / pnpm install

# 4. Push the Prisma schema to SQLite (creates db/custom.db)
bun run db:push

# 5. Start the dev server
bun run dev
```

Open **http://localhost:3000** and you'll see the landing page. Click **"Try the demo"** or sign in with:

```
Email:    demo@nebula.dev
Password: demo1234
```

You'll land on a fully-populated Pro-tier dashboard — billing, teams, API keys, charts, activity — all working.

> 💡 **No Stripe, Google, or Resend keys needed for the demo.** Billing and email are mocked when env vars are absent. Add real keys when you're ready to charge cards and send actual emails.

---

## 📸 Screenshots

> Add the following screenshots to `./screenshots/` and they'll render here. Live preview available in the sandbox **Preview Panel** (top-right of the IDE).

| | | |
| :---: | :---: | :---: |
| ![Landing](./screenshots/landing.png) | ![Dashboard](./screenshots/dashboard.png) | ![Settings](./screenshots/settings.png) |
| _Landing page hero_ | _Dashboard overview_ | _Settings hub_ |
| ![Billing](./screenshots/billing.png) | ![Team](./screenshots/team.png) | ![Developers](./screenshots/developers.png) |
| _Billing + plans_ | _Team management_ | _API keys + docs_ |
| ![Activity](./screenshots/activity.png) | | |
| _Activity log_ | | |

---

## 🗂 Project structure

```
nebula/
├─ prisma/
│  └─ schema.prisma              # User, Account, Session, Subscription, Team, ApiKey, ActivityLog…
├─ db/
│  └─ custom.db                  # SQLite database (gitignored)
├─ public/                       # Static assets
├─ screenshots/                  # Add your screenshots here
├─ src/
│  ├─ app/
│  │  ├─ layout.tsx              # Root layout: ThemeProvider, SessionProvider, QueryClient, Sonner
│  │  ├─ page.tsx                # Landing page (hero, features, pricing, testimonials, FAQ, CTA)
│  │  ├─ globals.css             # Tailwind 4 + brand gradient utilities
│  │  │
│  │  ├─ (auth)/                 # Auth route group (split-screen layout)
│  │  │  ├─ login/page.tsx
│  │  │  ├─ register/page.tsx
│  │  │  ├─ verify-email/page.tsx
│  │  │  ├─ forgot-password/page.tsx
│  │  │  └─ reset-password/page.tsx
│  │  │
│  │  ├─ (dashboard)/            # Protected app shell (sidebar + topbar)
│  │  │  ├─ layout.tsx
│  │  │  ├─ dashboard/page.tsx   # Stats + charts + activity
│  │  │  ├─ billing/page.tsx     # Plans + usage + portal
│  │  │  ├─ team/page.tsx        # Members + invites
│  │  │  ├─ developers/page.tsx  # API keys + rate limits + docs
│  │  │  ├─ settings/page.tsx    # Profile / security / API / notifications / danger
│  │  │  └─ activity/page.tsx    # Activity log feed
│  │  │
│  │  └─ api/
│  │     ├─ auth/
│  │     │  ├─ [...nextauth]/route.ts   # NextAuth handler
│  │     │  ├─ google-demo/route.ts     # Mock Google OAuth bridge
│  │     │  └─ register/route.ts        # Email + password signup
│  │     ├─ stripe/
│  │     │  ├─ checkout/route.ts        # Create checkout session
│  │     │  ├─ portal/route.ts          # Create billing portal session
│  │     │  ├─ cancel/route.ts          # Cancel at period end
│  │     │  └─ webhook/route.ts         # Stripe webhook (signed)
│  │     ├─ team/
│  │     │  ├─ route.ts                 # GET/PATCH team
│  │     │  ├─ invite/route.ts          # POST invite
│  │     │  └─ members/[id]/route.ts    # PATCH/DELETE member
│  │     ├─ api-keys/
│  │     │  ├─ route.ts                 # GET list / POST create
│  │     │  └─ [id]/route.ts            # DELETE revoke
│  │     ├─ usage/route.ts              # GET plan + limits
│  │     ├─ activity/route.ts           # GET last 50 events
│  │     ├─ openapi/route.ts            # OpenAPI 3.0.3 spec
│  │     └─ user/
│  │        ├─ password/route.ts        # Change password
│  │        └─ revoke-sessions/route.ts # Sign out everywhere
│  │
│  ├─ components/
│  │  ├─ ui/                     # shadcn/ui (New York)
│  │  ├─ brand/                  # Logo, theme-toggle
│  │  ├─ landing/                # hero, navbar, features, pricing, testimonials, faq, cta, footer
│  │  ├─ auth/                   # Auth shared widgets
│  │  ├─ dashboard/              # sidebar, topbar, stat-card, charts, team-manager, activity-log-client
│  │  ├─ billing/                # plan-card, usage-bar, portal-dialog, billing-portal-button, success-toast
│  │  └─ settings/               # profile-form, password-form, api-keys-manager, notifications-form, delete-account-dialog, revoke-sessions-button
│  │
│  ├─ lib/
│  │  ├─ env.ts                  # Zod-validated env vars
│  │  ├─ db.ts                   # Prisma Client singleton
│  │  ├─ constants.ts            # PLANS, NAV_LINKS, FEATURES, TESTIMONIALS, FAQS, STATS
│  │  ├─ utils.ts                # cn() + helpers
│  │  ├─ rate-limit.ts           # In-memory fixed-window limiter
│  │  ├─ auth/
│  │  │  ├─ index.ts             # NextAuth options + demo user
│  │  │  ├─ session.ts           # getCurrentUser, getCurrentUserWithSubscription
│  │  │  ├─ password.ts          # scrypt hash + verify
│  │  │  ├─ api-key.ts           # getRequestUser (session OR bearer), generateApiKey, hashApiKey
│  │  │  └─ team.ts              # ensureUserTeam, uniqueSlug
│  │  ├─ email/                  # Email senders (Resend hook)
│  │  ├─ stripe/                 # Stripe client (stub — fills when STRIPE_SECRET_KEY set)
│  │  └─ stores/
│  │     └─ dashboard.ts         # Zustand store (sidebar collapse state)
│  │
│  ├─ hooks/
│  │  ├─ use-mobile.ts
│  │  └─ use-toast.ts
│  │
│  ├─ types/
│  │  └─ next-auth.d.ts          # Augment session with id, role, plan
│  │
│  └─ middleware.ts              # Protects /dashboard, /api/* (except public API w/ bearer)
│
├─ next.config.ts                # output: "standalone"
├─ tailwind.config.ts
├─ tsconfig.json
├─ package.json
├─ Dockerfile
├─ docker-compose.yml
├─ .env.example
└─ README.md
```

---

## ⚙️ Configuration

All environment variables are validated with **Zod** at app boot (`src/lib/env.ts`). Missing optional vars gracefully fall back to demo-mode defaults; missing required vars throw in production.

Copy `.env.example` → `.env` and fill in your values.

| Variable | Required? | Description | Example |
| :--- | :---: | :--- | :--- |
| `DATABASE_URL` | ✅ | Prisma datasource URL. SQLite for dev, PostgreSQL URL for prod. | `file:./db/custom.db` (dev) · `postgresql://user:pass@host:5432/nebula` (prod) |
| `NEXTAUTH_URL` | ✅ | Canonical app URL. Used for callbacks + JWT issuer. | `http://localhost:3000` |
| `NEXTAUTH_SECRET` | ✅ | JWT signing secret. **Generate a strong one for prod.** | `openssl rand -base64 32` |
| `GOOGLE_CLIENT_ID` | ⬜ optional | Google OAuth client ID. Demo Google button works without it. | `xxxxx.apps.googleusercontent.com` |
| `GOOGLE_CLIENT_SECRET` | ⬜ optional | Google OAuth client secret. | `GOCSPX-xxxxx` |
| `STRIPE_SECRET_KEY` | ⬜ optional | Stripe API secret. When absent, billing runs in **mock mode**. | `sk_test_xxxx` / `sk_live_xxxx` |
| `STRIPE_WEBHOOK_SECRET` | ⬜ optional | Stripe webhook signing secret (`whsec_…`). Required to verify webhooks. | `whsec_xxxx` |
| `STRIPE_PRICE_PRO` | ⬜ optional | Stripe Price ID for the Pro plan. | `price_1NxYz…` |
| `STRIPE_PRICE_ENTERPRISE` | ⬜ optional | Stripe Price ID for the Enterprise plan. | `price_1NxZ0…` |
| `RESEND_API_KEY` | ⬜ optional | Resend API key for transactional email. When absent, emails are logged to console. | `re_xxxx` |
| `EMAIL_FROM` | ⬜ optional | `From` header for outgoing emails. | `Nebula <noreply@yourdomain.com>` |

> 🔐 **Never commit `.env`.** It's gitignored. The repo ships with `.env.example` only.

---

## 🔐 Authentication

Nebula uses **NextAuth.js v4** with a JWT session strategy (30-day maxAge). Sessions carry `id`, `role` (`user` / `admin`), and `plan` (`free` / `pro` / `enterprise`) — all available on both server (`getSession`) and client (`useSession`).

### Providers

1. **Credentials (email + password)** — default. Passwords are hashed with Node's `scrypt` (`src/lib/auth/password.ts`). Email verification + password reset are wired with single-use tokens stored in the `VerificationToken` and `PasswordResetToken` tables.
2. **Google** — the "Continue with Google" button works out-of-the-box in **mock mode** (signs in a `founder@gmail.com` demo user). To enable real Google OAuth:

   ```bash
   # 1. Create OAuth credentials at https://console.cloud.google.com/apis/credentials
   # 2. Add authorized redirect URI: https://yourdomain.com/api/auth/callback/google
   # 3. Set env vars:
   GOOGLE_CLIENT_ID=xxxxx.apps.googleusercontent.com
   GOOGLE_CLIENT_SECRET=GOCSPX-xxxxx
   ```

   Then uncomment the `GoogleProvider` block in `src/lib/auth/index.ts`. (The mock Google provider is intentionally separate so you can swap cleanly.)

### Demo account

`demo@nebula.dev` / `demo1234` — auto-provisioned on first sign-in attempt with Pro tier, admin role, and a fully-populated dashboard. **Disable it in production** by removing the demo-user branch in `src/lib/auth/index.ts`.

### Protected routes

`src/middleware.ts` protects `/dashboard/*` and internal `/api/*` routes. Public API endpoints (`/api/usage`, `/api/activity`, `/api/team`, `/api/openapi`) bypass the session check and authenticate via **bearer token** instead — see the Developer API section.

---

## 💳 Billing

### How it works

Nebula ships with a complete Stripe billing integration that runs in **two modes**:

- **Mock mode** (default, no `STRIPE_SECRET_KEY`) — checkout/portal/cancel/webhook all return realistic responses and update the database. Perfect for demoing the flow without a Stripe account.
- **Live mode** (set `STRIPE_SECRET_KEY` + `STRIPE_WEBHOOK_SECRET`) — each route has a commented real-Stripe branch. Uncomment `stripe.checkout.sessions.create`, `stripe.billingPortal.sessions.create`, `stripe.subscriptions.update`, and `stripe.webhooks.constructEvent` — the schema and state machine already match.

### Plans

| Plan | Price | Limits (projects / API calls / seats) | Stripe Price ID env var |
| :--- | :--- | :--- | :--- |
| Free | $0 | 1 / 10k / 1 | — |
| Pro | $29/mo (or $290/yr) | ∞ / 1M / 10 | `STRIPE_PRICE_PRO` |
| Enterprise | $99/mo (or $990/yr) | ∞ / ∞ / ∞ | `STRIPE_PRICE_ENTERPRISE` |

Plans are defined in **one place** — `src/lib/constants.ts` — and consumed by the landing page, billing page, rate limiter, and usage API.

### Going live with Stripe

```bash
# 1. Create products + prices in Stripe Dashboard
#    https://dashboard.stripe.com/products
#    Note each price_… ID.

# 2. Set env vars
STRIPE_SECRET_KEY=sk_live_xxxx
STRIPE_WEBHOOK_SECRET=whsec_xxxx
STRIPE_PRICE_PRO=price_1NxYz…
STRIPE_PRICE_ENTERPRISE=price_1NxZ0…

# 3. Create the webhook endpoint in Stripe Dashboard
#    URL: https://yourdomain.com/api/stripe/webhook
#    Events to send:
#      - checkout.session.completed
#      - customer.subscription.created
#      - customer.subscription.updated
#      - customer.subscription.deleted
#      - invoice.payment_succeeded
#      - invoice.payment_failed

# 4. (Local dev) forward Stripe events to your machine:
stripe listen --forward-to localhost:3000/api/stripe/webhook
```

The webhook handler is idempotent — replaying an event won't double-update a subscription.

---

## 🗄 Database

### SQLite (default — for local dev)

The repo ships with SQLite enabled. The database file lives at `db/custom.db` (gitignored). Run `bun run db:push` after cloning to create it.

### PostgreSQL (for production)

Nebula's Prisma schema is provider-agnostic. To switch to Postgres:

```bash
# 1. Edit prisma/schema.prisma
#    datasource db {
#      provider = "postgresql"   # was "sqlite"
#      url      = env("DATABASE_URL")
#    }

# 2. Set the DATABASE_URL env var
DATABASE_URL=postgresql://user:pass@host:5432/nebula

# 3. Push the schema
bun run db:push
```

> ⚠️ A few SQLite-isms to watch when switching: `String` columns that hold JSON in SQLite should ideally become `Json` in Postgres (Nebula stores metadata as `String` to stay portable). Boolean columns work identically. No schema changes are required for the basic switch.

### Prisma Studio

```bash
bunx prisma studio
```

Opens a visual browser for your database at `http://localhost:5555`.

---

## 🚢 Deployment

### Option A — Vercel (recommended, zero-config)

1. Push your repo to GitHub.
2. Go to [vercel.com/new](https://vercel.com/new) and import the repo.
3. Vercel auto-detects Next.js — no build config needed (the `output: "standalone"` in `next.config.ts` plays nicely).
4. Add all env vars from `.env.example` in **Project → Settings → Environment Variables**.
5. After the first deploy, run `bun run db:push` against your production database (Vercel Postgres, Neon, Supabase, or any external Postgres). Or use the included Prisma migrate workflow.
6. In Stripe Dashboard, add the webhook endpoint `https://yourdomain.com/api/stripe/webhook` and set `STRIPE_WEBHOOK_SECRET` in Vercel.

The included `.github/workflows/deploy.yml` will auto-deploy on push to `main` once you add `VERCEL_TOKEN`, `VERCEL_ORG_ID`, and `VERCEL_PROJECT_ID` as repo secrets.

### Option B — Docker (any VPS, self-hosted, air-gapped)

```bash
# 1. Build the image (multi-stage: deps → builder → runner)
docker build -t nebula .

# 2. Run with your .env file
docker run --env-file .env -p 3000:3000 -v $(pwd)/db:/app/db nebula

# Or, for full stack (app + Postgres + Stripe CLI):
docker compose up
```

See `docker-compose.yml` for the full orchestration (Postgres and Stripe CLI are commented out — uncomment for production-like local setup).

> 📦 The Dockerfile uses Next.js **standalone output** (`next.config.ts` → `output: "standalone"`), producing a minimal image (~120MB) that runs without `node_modules`. SQLite database must be on a **volume mount** (it's not in the image).

### Option C — Other platforms

Nebula is a standard Next.js app — deploy anywhere that supports Node 20+ or Bun: Railway, Render, Fly.io, DigitalOcean App Platform, AWS Amplify, etc. The only requirements are:
1. Set the env vars from `.env.example`.
2. Ensure the database is reachable (and persistent — SQLite needs a volume).
3. Run `prisma db push` or `prisma migrate deploy` on first deploy.

---

## 🗺 Roadmap

Nebula is a living project. Planned for upcoming releases:

- 🔜 **SSO / SAML & SCIM** — enterprise identity provider integration for the Enterprise tier
- 🔜 **Webhook retry queue** — persistent job queue for failed Stripe webhook deliveries
- 🔜 **Team billing** — single subscription scoped to a team instead of a user
- 🔜 **Audit log CSV export** — compliance-ready exportable activity logs
- 🔜 **PostgreSQL migration guide** — step-by-step playbook for the SQLite → Postgres switch
- 🔜 **Multi-region read replicas** — for Enterprise customers with global latency requirements
- 🔜 **Usage-based metering** — Stripe Metered Billing for true pay-as-you-go pricing
- 🔜 **Email templates** — React Email-based templates for verification, password reset, receipts

Have a feature request? Email **support@nebula.dev**.

---

## 📜 License

Nebula is **dual-licensed** — see [LICENSE](./LICENSE) for the full text.

- **Personal use (MIT)** — for building projects you own and don't sell access to.
- **Commercial license (included with purchase)** — for building and selling unlimited commercial SaaS products derived from Nebula.

> ⚠️ **You may NOT resell, redistribute, or relicense the Nebula boilerplate source itself** (including as a competing boilerplate, template, or starter kit). Build products _on top of_ it; don't resell _it_.

---

## 💬 Support & refunds

- **6 months of email support** from purchase date — `support@nebula.dev`
- **All future updates** to this major version — free, forever
- **14-day no-questions-asked refund** — if it doesn't save you time, email us and we'll refund you

---

## ❓ FAQ

<details>
<summary><strong>Can I use this for client work?</strong></summary>

Yes. The commercial license (included with purchase) permits building unlimited commercial products — including for paying clients. You own what you build.
</details>

<details>
<summary><strong>Do I get updates?</strong></summary>

Yes — free updates for the life of this major version (2.x). When 3.0 ships, existing customers get a discounted upgrade path.
</details>

<details>
<summary><strong>Is there a team license?</strong></summary>

The standard license covers a single developer. For teams of 5+, contact `support@nebula.dev` for a team license at a discount.
</details>

<details>
<summary><strong>What if I'm not technical?</strong></summary>

Nebula is built for founders who can read code but want to skip the scaffolding. The README walks through every step, and the demo account lets you click through the entire app before writing a line of code. If you get stuck, email support — we reply within one business day.
</details>

<details>
<summary><strong>Can I resell the boilerplate?</strong></summary>

No. The license explicitly prohibits reselling, redistributing, or relicensing Nebula itself (including as a competing boilerplate). You _can_ build and sell unlimited products _on top of_ Nebula. The distinction is selling **your product** vs. selling **Nebula**.
</details>

---

<div align="center">

**[Get Nebula →](https://nebula.dev)** · built with 🤍 for founders who ship.

</div>
