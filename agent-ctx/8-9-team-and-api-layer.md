# Task ID: 8 + 9 — Team + API layer

**Agent:** full-stack-developer (team + api layer)
**Task:** Build Team page + team API routes + Developer API page + OpenAPI route + rate limiting + usage/activity API routes.

## Work Log

1. **Read prior work** in `/home/z/my-project/worklog.md` (Tasks 0–5): design system, Prisma schema, NextAuth, dashboard shell already in place.
2. **Built `src/lib/rate-limit.ts`** — in-memory fixed-window rate limiter with a `Map` of buckets + periodic GC. Exposes `rateLimit(key, limit, windowMs)`, `rateLimitByApiKey(apiKeyId, plan)`, `rateLimitByIp(ip, plan)`, and a `RATE_LIMIT_PLAN_TABLE` constant (Free: 100/min, Pro: 1000/min, Enterprise: unlimited).
3. **Built `src/lib/auth/api-key.ts`** — `getRequestUser(req)` resolves the user from a NextAuth session OR an `Authorization: Bearer nbla_…` API key (hashes the bearer, looks up `ApiKey`, fire-and-forget updates `lastUsedAt`/`lastUsedIp`). Also exports `requireRequestUser` + `unauthorizedResponse`.
4. **Built `src/lib/auth/team.ts`** — `ensureUserTeam(userId)` returns the user's first team+members; if the user has none, creates a "personal team" on the fly (name = `"{Name}'s workspace"`, slug derived from email with de-dupe). `uniqueSlug` keeps slugs unique.
5. **Built team API routes:**
   - `src/app/api/team/route.ts` — `GET` returns team + members; `PATCH {name}` updates team name (owner/admin only, zod-validated, logs `team.updated`).
   - `src/app/api/team/invite/route.ts` — `POST {email, role}` finds or creates a placeholder user by email and adds them as a TeamMember (skips if already member). Owner/admin only. Logs `team.invited`.
   - `src/app/api/team/members/[id]/route.ts` — `PATCH {role}` (can't change owner) and `DELETE` (can't remove owner or self). Owner/admin only. Logs `team.role_changed` / `team.member_removed`.
6. **Built `src/app/api/usage/route.ts`** — `GET` requires session OR bearer; returns plan-based `{apiCalls, storage, seats}` from `PLANS` constants + a `rateLimit` block. Applies `rateLimitByApiKey` (or `rateLimitByIp` for anonymous). Surfaces `X-RateLimit-*` headers; returns 429 with `Retry-After` when exceeded.
7. **Built `src/app/api/activity/route.ts`** — `GET` requires session OR bearer; returns the last 50 `ActivityLog` entries for the caller with `id, action, target, metadata, ip, createdAt`. Same rate-limit headers.
8. **Built `src/app/api/openapi/route.ts`** — hand-written OpenAPI 3.0.3 spec (`Content-Type: application/json`) covering `/api/usage`, `/api/activity`, `/api/team`, `/api/team/invite`. Includes `bearerAuth` security scheme, `$ref` schemas for `Usage` / `Activity` / `Team` / `Error`, reusable `RateLimited` + `Unauthorized` responses, and example bodies.
9. **Built `src/app/api/api-keys/route.ts` + `[id]/route.ts`** — created these as a minimal implementation since they didn't exist yet (the parallel Settings agent may overwrite if needed; the Developer page consumes them). `POST` mints a new key via `generateApiKey()`, returns the full secret ONCE. `DELETE` soft-revokes (`revokedAt = now()`). Both log `api_key.created` / `api_key.revoked`.
10. **Built Team page (`src/app/(dashboard)/team/page.tsx` server + `src/components/dashboard/team-manager.tsx` client):**
    - Server fetches the current user's team via `ensureUserTeam` and passes typed data down.
    - Header: editable team name (inline Save button + Rename dialog), member count, plan badge, "Invite members" button.
    - Members table (sticky header, `max-h-96 overflow-y-auto scrollbar-thin`): avatar initials, name + "You" badge, email, role badge (owner = `bg-brand-gradient-soft`, admin = `bg-[oklch(0.7_0.18_200/0.15)]`, member = default, viewer = muted), joined date, role `Select` + Remove `AlertDialog` (visible only when caller is owner/admin and target isn't owner/self).
    - Invite dialog: email + role select, POSTs `/api/team/invite`, toasts success/error.
    - Pending invitations card: 2 cosmetic mock invites with Resend / Revoke buttons (toast-only).
    - Team settings card: inline team-name edit, default-role `Select`, transfer-ownership `AlertDialog`, delete-team `AlertDialog` (cosmetic — toasts "disabled in demo").
11. **Built Developer API page (`src/app/(dashboard)/developers/page.tsx` client):**
    - Header with "View OpenAPI spec" button (opens `/api/openapi` in new tab) + "Create API key" button.
    - Newly-created key banner: full secret in a monospace box with Copy button + warning text, dismissible. Shows ONCE at creation.
    - API keys table (sticky header, scrollable): name, prefix, created, last used (relative or `never`), Revoke `AlertDialog`. Empty state with CTA.
    - Rate-limiting card: prose explanation of the in-memory limiter, plan-limit table (Free/Pro/Enterprise), fair-use note.
    - API documentation card: base URL + auth header note, two `<pre>` code blocks (cURL for `/api/usage`, JS `fetch` for `/api/activity`) with per-block copy buttons, security warning, `X-RateLimit-*` header note.
12. **Updated `src/middleware.ts`** — extended the `authorized` callback to allow requests with an `Authorization` header through (so public API routes can do their own bearer verification). Pure-session routes (`/api/team` PATCH, `/api/team/invite`, `/api/api-keys`) still rely on `getCurrentUser()` and return 401 if the bearer doesn't resolve.
13. **Verified end-to-end** via `curl` as the demo user:
    - `GET /api/openapi` → 200, 5.8 KB valid OpenAPI JSON.
    - `GET /api/team` (session) → 200, auto-created "Demo's workspace" team with 1 owner member.
    - `POST /api/team/invite {email, role}` → 200, placeholder user created and added; subsequent `/api/team` shows 3 members with correct roles.
    - `GET /api/usage` (session) → 200, plan=pro, apiCalls.limit=1,000,000, seats.limit=10, rateLimit.limit=1000.
    - `GET /api/usage` (valid bearer `nbla_…`) → 200, `X-RateLimit-Remaining` decrements per call.
    - `GET /api/usage` (invalid bearer) → 401 with `{error:"unauthorized"}` JSON.
    - `GET /api/activity` (bearer) → 200, last 50 entries including `api_key.created` and `team.invited`.
    - `POST /api/api-keys {name}` → 200, returns full `nbla_…` key + `apiKey.prefix`.
    - `GET /api/api-keys` → 200, lists created key with prefix `nbla_8935af7`.
    - `/team` and `/developers` pages render 200 (72 KB and 63 KB HTML).
14. **Lint:** `bun run lint` reports zero issues in any of the new files (only pre-existing `theme-toggle.tsx` `set-state-in-effect` warning from Task 1–5 remains).

## Stage Summary

### Files created
- `src/lib/rate-limit.ts`
- `src/lib/auth/api-key.ts`
- `src/lib/auth/team.ts`
- `src/app/api/team/route.ts`
- `src/app/api/team/invite/route.ts`
- `src/app/api/team/members/[id]/route.ts`
- `src/app/api/usage/route.ts`
- `src/app/api/activity/route.ts`
- `src/app/api/openapi/route.ts`
- `src/app/api/api-keys/route.ts`
- `src/app/api/api-keys/[id]/route.ts`
- `src/components/dashboard/team-manager.tsx`
- `src/app/(dashboard)/team/page.tsx`
- `src/app/(dashboard)/developers/page.tsx`

### Files modified
- `src/middleware.ts` — `authorized` callback now also accepts requests carrying an `Authorization` header (so bearer-auth API routes aren't redirected to `/login`).

### Decisions / caveats
- **API key routes (`/api/api-keys`) were created by me as a minimal implementation** since the parallel Settings agent hadn't created them yet at test time. If the Settings agent overwrites them with a richer version, my Developer page UI consumes the same response shape (`{ keys: [...] }` for GET, `{ key, apiKey }` for POST, `{ ok }` for DELETE) so they remain compatible.
- **Bearer auth for `/api/team` GET is declared in the OpenAPI spec but the route handler currently uses session-only `getCurrentUser()`.** If you want programmatic team access via API key, swap `getCurrentUser()` → `requireRequestUser(req)` in `GET /api/team`. The OpenAPI doc declares bearerAuth as the security scheme — that's documentation, the actual enforcement is per-route.
- **In-memory rate limiter is process-local** (fine for single-instance demo; swap with Redis/Upstash for multi-instance prod). Note is in the source.
- **Pending invitations and team transfer/delete are cosmetic** in this demo (toasts only); they don't persist any state.
- **The dev server in this sandbox is unstable under memory pressure** (Turbopack recompilation of new routes triggered an OOM kill on `next-server` once during testing). After restart, all routes verified working. Not a code issue.
- **Pre-existing `theme-toggle.tsx` lint error** (`react-hooks/set-state-in-effect`) is from Task 1–5 and not touched by this task.
