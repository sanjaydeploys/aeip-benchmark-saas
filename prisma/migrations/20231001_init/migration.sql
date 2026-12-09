-- prisma migration: init
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TABLE "tenant" (
  id TEXT PRIMARY KEY DEFAULT cuid(),
  name TEXT NOT NULL,
  "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT now(),
  "updatedAt" TIMESTAMP WITH TIME ZONE DEFAULT now()
);

CREATE TABLE "user" (
  id TEXT PRIMARY KEY DEFAULT cuid(),
  email TEXT NOT NULL UNIQUE,
  password TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'USER',
  "tenantId" UUID NOT NULL,
  "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT now(),
  "updatedAt" TIMESTAMP WITH TIME ZONE DEFAULT now(),
  FOREIGN KEY ("tenantId") REFERENCES "tenant"(id)
);
CREATE INDEX "user_tenantId_idx" ON "user"("tenantId");

CREATE TABLE "project" (
  id TEXT PRIMARY KEY DEFAULT cuid(),
  name TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'ACTIVE',
  "tenantId" UUID NOT NULL,
  "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT now(),
  "updatedAt" TIMESTAMP WITH TIME ZONE DEFAULT now(),
  FOREIGN KEY ("tenantId") REFERENCES "tenant"(id)
);
CREATE INDEX "project_tenantId_idx" ON "project"("tenantId");

CREATE TABLE "task" (
  id TEXT PRIMARY KEY DEFAULT cuid(),
  title TEXT NOT NULL,
  description TEXT,
  status TEXT NOT NULL DEFAULT 'TODO',
  priority TEXT NOT NULL DEFAULT 'MEDIUM',
  "projectId" UUID NOT NULL,
  "tenantId" UUID NOT NULL,
  "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT now(),
  "updatedAt" TIMESTAMP WITH TIME ZONE DEFAULT now(),
  FOREIGN KEY ("projectId") REFERENCES "project"(id),
  FOREIGN KEY ("tenantId") REFERENCES "tenant"(id)
);
CREATE INDEX "task_tenantId_idx" ON "task"("tenantId");
-- GIN index for full‑text search (placeholder column search_vector)
CREATE INDEX "task_search_vector_gin" ON "task" USING gin(search_vector);

-- RLS policies (generated later)
