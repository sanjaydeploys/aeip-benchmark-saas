# AEIP Benchmark SaaS — built by 21 autonomous agents

Production-grade, enterprise-class, multi-tenant project management SaaS.

## Architecture

```
aeip-benchmark-saas/
├── apps/
│   ├── api/          # NestJS 10 — backend API
│   └── web/          # Next.js 14 App Router — frontend
├── packages/
│   ├── shared-types/ # Shared TypeScript types & Zod schemas
│   ├── eslint-config/ # Shared ESLint configuration
│   └── tsconfig/     # Shared TypeScript configurations
├── prisma/           # Prisma schema & migrations
├── infra/            # Terraform, Docker
└── .github/          # CI/CD workflows
```

## Stack

| Layer | Technology |
|---|---|
| Backend | NestJS 10, TypeScript strict |
| ORM | Prisma 5+ (PostgreSQL 15+) |
| Cache / Queue | Redis 7, BullMQ |
| Auth | Passport.js, JWT RS256, argon2id |
| Frontend | Next.js 14 App Router |
| Styling | Tailwind CSS, shadcn/ui |
| State | React Query v5 |
| Forms | React Hook Form + Zod |
| Testing | Vitest, Supertest, Playwright, axe-core |
| Infra | Docker, Terraform, AWS ECS Fargate |

## Quick Start

### Prerequisites
- Node.js 20 (`.nvmrc`)
- pnpm 9+
- Docker & Docker Compose

### Development

```bash
# Install dependencies
pnpm install

# Start infrastructure (postgres + redis)
docker compose up postgres redis -d

# Run database migrations
pnpm --filter api prisma migrate dev

# Start all apps in development mode
pnpm dev
```

### Environment Variables

Copy and configure environment files:

```bash
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env
```

See each app's `.env.example` for required variables.

## Security

- PostgreSQL Row-Level Security on every tenant-scoped table
- JWT RS256 — access 15min, refresh 7d httpOnly cookies
- Refresh token rotation with Redis revocation
- argon2id password hashing
- Rate limiting: 100 req/15min per IP, 10/15min on auth routes
- Full audit log on every mutation
- CSRF protection on all state-changing endpoints

## CI/CD

GitHub Actions pipeline: lint → typecheck → test → security scan → Docker build

## License

Proprietary — All rights reserved.
