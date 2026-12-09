# Row‑Level Security (RLS) Policies

All tenant‑scoped tables are protected by PostgreSQL RLS policies. The policies enforce that only rows belonging to the current tenant (set via the session variable `app.tenant_id`) can be accessed.

## Example Policy
```sql
CREATE POLICY tenant_isolation ON "user"
  USING ("tenant_id" = current_setting('app.tenant_id')::uuid);
ALTER TABLE "user" ENABLE ROW LEVEL SECURITY;
```

## Generated Policies
The file `prisma/rls-policies.sql` contains a `CREATE POLICY` statement for each tenant‑scoped model defined in the schema (User, Project, Task, etc.). The policies are applied automatically during migration.

## Using `withTenantContext`
The `PrismaService.withTenantContext` helper wraps queries in a transaction and executes:
```sql
SET LOCAL app.tenant_id = '<tenantId>';
```
Ensuring the correct RLS context for all subsequent queries within that transaction.
