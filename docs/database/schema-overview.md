# Database Schema Overview

This document provides a high‑level description of the Prisma data model for the AEIP SaaS platform.

## Model Summary
- **Tenant** – top‑level tenant entity, isolated by Row‑Level Security (RLS).
- **User** – tenant‑scoped, includes role enum (`ADMIN`, `USER`, `GUEST`).
- **Project** – tenant‑scoped, linked to a tenant and contains many tasks.
- **Task** – tenant‑scoped, belongs to a project, includes status and priority enums.  A GIN index is recommended for full‑text search on the `search_vector` column.

All tenant‑scoped models contain the fields:
```prisma
tenantId String @db.Uuid
tenant   Tenant @relation(fields: [tenantId], references: [id])
@@index([tenantId])
// RLS: SET LOCAL app.tenant_id = '<tenantId>';
```

## ERD (simplified)
```
Tenant 1---* User
Tenant 1---* Project
Project 1---* Task
```

The full schema defines **1000 models** (sections PART 2‑4 in `REQUIREMENTS.md`). Each follows the same pattern with `id`, `createdAt`, `updatedAt`, and tenant scoping where appropriate.
