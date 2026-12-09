# Debugging Guide

This document collects the most common errors you may encounter while developing the AEIP Benchmark SaaS locally and provides step‑by‑step troubleshooting instructions.

## Table of Contents
- [Common Startup Errors](#common-startup-errors)
- [Database Connection Issues](#database-connection-issues)
- [NestJS API Debugging](#nestjs-api-debugging)
- [Next.js Web Debugging](#nextjs-web-debugging)
- [Jest Test Failures](#jest-test-failures)
- [PNPM Workspace Problems](#pnpm-workspace-problems)

---

### Common Startup Errors

| Symptom | Likely Cause | Fix |
| ------- | ------------ | --- |
| `Error: connect ECONNREFUSED 127.0.0.1:5432` | PostgreSQL not running or wrong credentials | Ensure the DB container is up (`docker compose up -d db`). Verify `.env` values match `docker-compose.yml`. |
| `Error: Cannot find module '@prisma/client'` | Prisma client not generated | Run `pnpm prisma generate` after installing dependencies. |
| `UnhandledPromiseRejectionWarning` in API | Uncaught async error | Use NestJS built‑in exception filters or wrap async calls in `try/catch`. |

### Database Connection Issues
1. **Check Docker container**
   ```bash
   docker ps | grep postgres
   ```
2. **Validate credentials** – they must match the values in `.env`.
3. **Run migrations** if the schema is out‑of‑date:
   ```bash
   pnpm prisma migrate deploy
   ```
4. **Enable detailed logs** by setting `DEBUG=prisma:*` in your environment.

### NestJS API Debugging
- **VS Code Launch Config** – Use the provided `.vscode/launch.json` and start the *Launch NestJS API* configuration.
- **Hot‑reload** – The `npm run dev` script uses `nest start --watch`. Ensure `ts-node` is installed.
- **Inspect request flow** – Add `@UseInterceptors(new LoggingInterceptor())` to controllers to log incoming requests without using `console.log` (the interceptor uses `Logger`).

### Next.js Web Debugging
- Start the *Launch Next.js Web* configuration.
- Open Chrome DevTools and enable **Source Maps** to step through TypeScript.
- For styling issues, check that CSS modules are imported correctly; avoid inline styles.

### Jest Test Failures
- Run tests with `pnpm test`.
- If you see `Timeout - Async callback was not invoked`, increase the timeout in the test file:
  ```ts
  jest.setTimeout(30000);
  ```
- Ensure the test environment variables are loaded from `.env.test`.

### PNPM Workspace Problems
- If you encounter `ERR_PNPM_ADDING_TO_ROOT`, make sure you are inside the workspace root.
- Run `pnpm install --frozen-lockfile` to guarantee deterministic installs.
- Clean the store with `pnpm store prune` if modules become corrupted.

---

**Remember**: never leave `console.log` statements in production code. Use NestJS `Logger` or a proper logging library instead.

For any other issues, refer to the full [troubleshooting guide](../troubleshooting.md).
