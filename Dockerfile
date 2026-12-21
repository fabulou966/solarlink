# ────────────────────────────────────────────────────────────────
# Dockerfile — SolarLink (Next.js 16, standalone output)
# Multi-stage: deps → build → runner. No secrets are baked in.
# ────────────────────────────────────────────────────────────────

# ---- Base image (alpine for small size) ----
FROM node:20-alpine AS base
WORKDIR /app
RUN apk add --no-cache libc6-compat

# ---- Dependencies ----
FROM node:20-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json* ./
RUN npm ci

# ---- Build ----
FROM node:20-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
# Next.js public NEXT_PUBLIC_* values are inlined at build time.
# They default to empty (no database): the site then uses fallbackProjects
# and the quote form hands off to WhatsApp. docker-compose.yml passes
# host.docker.internal:54321 for local Supabase; CI passes repository vars.
ARG NEXT_PUBLIC_SUPABASE_URL=""
ARG NEXT_PUBLIC_SUPABASE_ANON_KEY=""
ENV NEXT_PUBLIC_SUPABASE_URL=${NEXT_PUBLIC_SUPABASE_URL}
ENV NEXT_PUBLIC_SUPABASE_ANON_KEY=${NEXT_PUBLIC_SUPABASE_ANON_KEY}
ENV NEXT_TELEMETRY_DISABLED 1
RUN npm run build

# ---- Runner (standalone) ----
FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV production
ENV NEXT_TELEMETRY_DISABLED 1
ENV PORT 3000
ENV HOSTNAME 0.0.0.0

# Non-root user for the standalone server.
RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

# Standalone output produced by `output: "standalone"`.
COPY --from=builder --chown=nextjs:nodejs /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs
EXPOSE 3000

# `server.js` is the entrypoint emitted by standalone output.
CMD ["node", "server.js"]
