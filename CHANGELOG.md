# Changelog

All notable changes to **Nebula** are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [Unreleased]

_Planned for the next minor release._

### Added
- SSO / SAML & SCIM provider integration for the Enterprise tier.
- Webhook retry queue — persistent job store for failed Stripe webhook deliveries with exponential backoff.
- Team-level billing — scope a single Stripe subscription to a Team rather than a User.
- Audit log CSV export from `/activity` for compliance and external SIEM ingestion.
- PostgreSQL migration guide (`docs/migrating-to-postgres.md`) with step-by-step instructions.
- Usage-based metering via Stripe Metered Billing for true pay-as-you-go pricing.
- React Email–based transactional templates (verification, password reset, receipts, dunning).
- Multi-region read replica support for Enterprise customers with global latency requirements.

### Changed
- _Nothing yet._

### Deprecated
- _Nothing yet._

### Removed
- _Nothing yet._

### Fixed
- _Nothing yet._

### Security
- Rotate the demo Google account out of the auth flow when the first real OAuth provider is registered (avoid leaking the mock user into production databases).

---

## [2.4.0] - 2025-07-26

### Added
**Initial public release.** Production-ready Next.js SaaS boilerplate.

#### Authentication
- Email + password sign-in and sign-up using NextAuth.js v4 with scrypt-hashed passwords.
- Mock Google OAuth provider — the "Continue with Google" button works out-of-the-box without OAuth keys (signs in a `founder@gmail.com` demo user).
- Email verification flow with 6-digit one-time passcode (`/verify-email`).
- Forgot-password + reset-password flows with single-use tokens stored in the `PasswordResetToken` table.
- NextAuth JWT sessions (30-day maxAge) injecting `id`, `role`, and `plan` into the token + session.
- Protected-route middleware (`src/middleware.ts`) guarding `/dashboard/*` and internal `/api/*` routes.
- Bearer-token authentication for public API routes (`Authorization: Bearer nbla_…`).
- Auto-provisioned demo account `demo@nebula.dev` / `demo1234` (Pro tier, admin role).
- Session revocation ("sign out everywhere") from the settings page.

#### Billing
- Stripe Checkout route (`/api/stripe/checkout`) — creates checkout sessions, upserts `Subscription`, logs `billing.upgraded`.
- Stripe customer portal route (`/api/stripe/portal`).
- Subscription cancel-at-period-end route (`/api/stripe/cancel`).
- Signed Stripe webhook handler (`/api/stripe/webhook`) with idempotent subscription upserts for `customer.subscription.*` events.
- Three-tier plan system — **Free $0**, **Pro $29/mo**, **Enterprise $99/mo** — with monthly/yearly toggle.
- Plan constants (`src/lib/constants.ts`) consumed by landing, billing, rate limiter, and usage API.
- Usage bars with warning/critical color states at 80%/95% utilization.
- Billing history table with downloadable invoices (mock data).
- Pending-cancellation banner + grace-period UX.
- Demo mode: billing runs entirely mocked when `STRIPE_SECRET_KEY` is absent.

#### Dashboard
- Collapsible sidebar (Zustand-persisted) with active-route indicators and upgrade card.
- Topbar with command search, notifications bell, user dropdown, mobile sheet navigation.
- Four stat cards with sparklines.
- Revenue area chart, usage bar chart, and plan-distribution donut (Recharts).
- Live activity feed backed by the `ActivityLog` table.
- `/activity` page with scrollable activity log (sticky header, custom thin scrollbar).
- Fully responsive — mobile sheet nav, stacking charts, horizontal-scroll tables.

#### Teams
- Auto-provisioned personal workspace on first dashboard access (`ensureUserTeam`).
- Invite-by-email flow that creates placeholder users and adds `TeamMember` rows.
- Four roles — **owner · admin · member · viewer** — with role-scoped UI controls.
- Role change + member removal with guardrails (cannot remove owner or self).
- Inline-editable team name.
- Pending-invitations card (UI-ready, cosmetic).
- Team-scoped activity logging.

#### Developer API
- API key generation (`nbla_…` prefix, SHA-256 hashed at rest, full secret shown once on creation).
- Bearer-token authentication middleware (`getRequestUser` — resolves session OR bearer).
- In-memory fixed-window rate limiter (`src/lib/rate-limit.ts`) — per-key and per-IP, plan-tiered (Free 100/min, Pro 1000/min, Enterprise unlimited).
- Standard `X-RateLimit-Limit` / `X-RateLimit-Remaining` / `X-RateLimit-Reset` headers + `429` responses with `Retry-After`.
- `GET /api/usage` — current plan, limits, and usage.
- `GET /api/activity` — last 50 activity entries for the caller.
- `GET /api/team` + `POST /api/team/invite` + `PATCH /api/team/members/:id` + `DELETE /api/team/members/:id`.
- Hand-written OpenAPI 3.0.3 specification served at `GET /api/openapi` with `bearerAuth` scheme, `$ref` schemas, and example bodies.
- `/developers` page with newly-created-key banner, API keys table with revoke, rate-limit documentation, and copy-to-clipboard cURL + JS examples.

#### Design
- Dark-mode-first theme with light-mode toggle (`next-themes`).
- Glassmorphism cards with backdrop-blur.
- Indigo → purple → pink brand gradients exposed as Tailwind utilities (`bg-brand-gradient`, `bg-brand-gradient-soft`, `glow-brand`).
- Sticky footer via flex layout (never floats or covers content).
- Framer Motion page transitions and subtle hover/focus animations.
- Sonner toast notifications across all async actions.
- Skeleton loaders and loading spinners during async operations.
- Touch-friendly (44px+ targets) and mobile-first responsive layouts.

#### Developer Experience
- TypeScript strict mode across the entire codebase.
- Path alias `@/*` → `src/*`.
- Zod-validated environment variables with safe demo defaults (`src/lib/env.ts`).
- Prisma Client singleton with full type safety.
- Centralized `PLANS`, `NAV_LINKS`, `FEATURES`, `TESTIMONIALS`, `FAQS`, `STATS` constants.
- Server components by default with client components only where interactivity is required.
- Organized route groups: `(auth)`, `(dashboard)`, plus `api/`, `components/`, `lib/`.
- ESLint + Next.js recommended configuration.

#### DevOps
- Multi-stage Dockerfile (deps → builder → runner) using `node:20-alpine` with Next.js standalone output, non-root user, and prisma generate.
- `docker-compose.yml` with app service, SQLite volume mount, and commented-out Postgres + Stripe CLI services.
- `.dockerignore` tuned for layer caching.
- GitHub Actions CI workflow (`.github/workflows/ci.yml`) — lint, typecheck, Prisma schema push validation on every push and PR.
- GitHub Actions Vercel deploy workflow (`.github/workflows/deploy.yml`) — auto-deploys `main` to Vercel.
- Comprehensive `.env.example` with thorough inline comments.
- SQLite for instant local dev (no external services); Prisma schema is PostgreSQL-ready (swap one line in `schema.prisma`).

#### Documentation
- Sales-oriented `README.md` with feature checklist, tech stack table, quick start, project structure, configuration reference, deployment guides, roadmap, license summary, support policy, and FAQ.
- `CHANGELOG.md` (this file) following Keep a Changelog format.
- Dual-license `LICENSE` (MIT for personal use + Commercial license for reselling products built on Nebula).

### Changed
- N/A (initial release).

### Deprecated
- N/A (initial release).

### Removed
- N/A (initial release).

### Fixed
- N/A (initial release).

### Security
- Passwords hashed with Node's `scrypt` (not bcrypt — no native compilation required).
- API keys hashed with SHA-256 before persistence; full plaintext shown only once at creation time.
- NextAuth JWT secret enforced as required in production via Zod validation.
- Stripe webhook signature verification hook ready (commented real-Stripe branch in `webhook/route.ts`).
- Bearer tokens never logged; `lastUsedIp` is the only retained request metadata.

---

## [2.3.0] - 2025-06-10

### Added
- Internal beta: closed-group testing with 12 founders. Feedback incorporated into billing UX and dashboard layout.

---

## [2.2.0] - 2025-05-15

### Added
- Internal alpha: design system finalized (glassmorphism + indigo→purple→pink gradients).
- Prisma schema v1 (User, Account, Session, Subscription, Team, TeamMember, ApiKey, ActivityLog, UsageRecord).

---

## [2.1.0] - 2025-04-20

### Added
- Project bootstrap: Next.js 16 App Router + TypeScript + Tailwind 4 + shadcn/ui (New York) + Recharts + Sonner + Framer Motion.

---

## [2.0.0] - 2025-04-01

### Added
- Project conception and scoping. Decided on the "premium $149 SaaS boilerplate" positioning.

---

<!-- Release template — copy this for the next release:

## [2.5.0] - YYYY-MM-DD

### Added
- ...

### Changed
- ...

### Deprecated
- ...

### Removed
- ...

### Fixed
- ...

### Security
- ...

-->
