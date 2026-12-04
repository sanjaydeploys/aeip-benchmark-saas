# ─────────────────────────────────────────────────────────────────────────────
# Stage 1: deps — install only production dependencies
# ─────────────────────────────────────────────────────────────────────────────
FROM node:20-alpine AS deps
WORKDIR /app

# Install OS-level build tools needed for native addons (argon2, etc.)
RUN apk add --no-cache python3 make g++ libc6-compat

COPY package*.json ./
COPY apps/api/package*.json ./apps/api/
COPY packages/shared/package*.json ./packages/shared/

RUN npm ci --workspace=apps/api --workspace=packages/shared --omit=dev

# ─────────────────────────────────────────────────────────────────────────────
# Stage 2: builder — compile TypeScript
# ─────────────────────────────────────────────────────────────────────────────
FROM node:20-alpine AS builder
WORKDIR /app

RUN apk add --no-cache python3 make g++ libc6-compat

COPY package*.json ./
COPY apps/api/package*.json ./apps/api/
COPY packages/shared/package*.json ./packages/shared/

RUN npm ci --workspace=apps/api --workspace=packages/shared

COPY apps/api/ ./apps/api/
COPY packages/shared/ ./packages/shared/
COPY prisma/ ./prisma/

# Generate Prisma client
RUN cd apps/api && npx prisma generate --schema=../../prisma/schema.prisma

# Compile TypeScript
RUN npm run build --workspace=apps/api

# ─────────────────────────────────────────────────────────────────────────────
# Stage 3: production — minimal runtime image
# ─────────────────────────────────────────────────────────────────────────────
FROM node:20-alpine AS production
WORKDIR /app

ENV NODE_ENV=production

# Non-root user for security
RUN addgroup -g 1001 -S nodejs && adduser -S nestjs -u 1001

# Copy production deps and compiled output
COPY --from=deps --chown=nestjs:nodejs /app/node_modules ./node_modules
COPY --from=deps --chown=nestjs:nodejs /app/apps/api/node_modules ./apps/api/node_modules
COPY --from=builder --chown=nestjs:nodejs /app/apps/api/dist ./apps/api/dist
COPY --from=builder --chown=nestjs:nodejs /app/prisma ./prisma

USER nestjs

EXPOSE 3001

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -qO- http://localhost:3001/api/v1/health/live || exit 1

CMD ["node", "apps/api/dist/main"]
