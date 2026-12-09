# ADR 001 – Prisma over TypeORM

**Status:** Accepted

**Context:**
The project requires a type‑safe, modern ORM for PostgreSQL that integrates well with NestJS and supports migrations, relational queries, and type‑inferred models.

**Decision:**
Adopt **Prisma** as the data access layer instead of TypeORM.

**Reasons:**
- Prisma generates a strongly‑typed client from the schema, eliminating runtime type errors.
- Migration workflow (`prisma migrate`) is declarative and reliable.
- Excellent developer experience with auto‑completion and VS Code integration.
- Active community and frequent updates.

**Consequences:**
- Prisma schema (`schema.prisma`) will be the single source of truth for the database model.
- Existing TypeORM decorators and repositories are removed.
- Data‑access services will inject `PrismaService` and use the generated client.

**References:**
- https://www.prisma.io/
- https://github.com/prisma/prisma
