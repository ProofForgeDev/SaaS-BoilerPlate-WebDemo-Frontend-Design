# ──────────────────────────────────────────────────────────────────────────────
# Nebula — Multi-stage Dockerfile
# Builds a minimal standalone Next.js image (~120MB) that runs without node_modules.
# ──────────────────────────────────────────────────────────────────────────────
#
# Build:
#   docker build -t nebula .
#
# Run (with SQLite — db on a volume so it survives restarts):
#   docker run --env-file .env -p 3000:3000 -v $(pwd)/db:/app/db nebula
#
# Run (with Postgres — see docker-compose.yml for full orchestration):
#   docker run --env-file .env -p 3000:3000 nebula
#
# NOTE on SQLite: the database file (db/custom.db) lives outside the image.
#   ALWAYS mount a volume at /app/db when running with DATABASE_URL=file:./db/custom.db
#   or your data will be lost when the container is recreated.
#
# ──────────────────────────────────────────────────────────────────────────────

# ── Stage 1: deps ─────────────────────────────────────────────────────────────
# Install all dependencies (including devDeps — needed for the build).
FROM node:20-alpine AS deps

# Bun is faster than npm for install, but stick with npm here for max compat.
# Swap to oven/bun:1-alpine if you prefer bun install.
RUN apk add --no-cache libc6-compat openssl

WORKDIR /app

# Copy lockfile + package.json first for layer caching.
COPY package.json package-lock.json* ./
COPY prisma ./prisma

# Install with npm ci (faster + reproducible from lockfile).
# Falls back to npm install if no lockfile is present.
RUN if [ -f package-lock.json ]; then npm ci; else npm install; fi

# ── Stage 2: builder ──────────────────────────────────────────────────────────
# Build the Next.js standalone output and generate the Prisma client.
FROM node:20-alpine AS builder

RUN apk add --no-cache libc6-compat openssl

WORKDIR /app

# Bring over installed deps from the previous stage.
COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Set build-time env (Next.js reads some at build time).
ENV NEXT_TELEMETRY_DISABLED=1
ENV NODE_ENV=production

# Generate the Prisma client (creates node_modules/@prisma/client).
RUN npx prisma generate

# Build Next.js — produces .next/standalone/ because next.config.ts sets
# output: "standalone". The standalone bundle includes only the files needed
# to run the server (no full node_modules).
RUN npm run build

# ── Stage 3: runner ───────────────────────────────────────────────────────────
# Minimal production image — only what's needed to run the standalone server.
FROM node:20-alpine AS runner

RUN apk add --no-cache libc6-compat openssl

WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
# The standalone server respects PORT env (default 3000).
ENV PORT=3000
ENV HOSTNAME=0.0.0.0

# Create a non-root user for security (Next.js standalone supports this).
RUN addgroup --system --gid 1001 nodejs \
 && adduser --system --uid 1001 nextjs

# Copy the standalone server bundle (includes node_modules/.prisma + @prisma/client).
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
# Copy the static assets Next.js needs at runtime.
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
# Copy the public folder (favicons, og images, etc.).
COPY --from=builder --chown=nextjs:nodejs /app/public ./public

# Copy the Prisma schema so `prisma db push` can run inside the container
# (optional — only needed if you run migrations from the image rather than CI).
COPY --from=builder --chown=nextjs:nodejs /app/prisma ./prisma

# Create the db directory for SQLite (will be mounted as a volume in production).
RUN mkdir -p /app/db && chown -R nextjs:nodejs /app/db

USER nextjs

EXPOSE 3000

# Healthcheck — the Next.js server responds with 200 on /.
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD wget -qO- http://localhost:3000/ >/dev/null 2>&1 || exit 1

# Run the standalone Next.js server.
# (package.json `start` script also works: `node .next/standalone/server.js`)
CMD ["node", "server.js"]
