import { Injectable, OnModuleInit } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit {
  async onModuleInit(): Promise<void> {
    await this.$connect();
  }

  /**
   * Executes a callback within a transaction that sets the PostgreSQL
   * session-level config `app.tenant_id` for Row-Level Security (RLS).
   *
   * All queries inside `fn` will be scoped to the given tenant via:
   *   CREATE POLICY tenant_isolation ON <table>
   *     USING (tenant_id = current_setting('app.tenant_id')::text);
   *
   * @param tenantId - The tenant's cuid to scope this transaction
   * @param fn       - Async callback receiving the transactional PrismaClient
   */
  async withTenantContext<T>(
    tenantId: string,
    fn: (prisma: PrismaClient) => Promise<T>,
  ): Promise<T> {
    return this.$transaction(async (tx) => {
      await tx.$executeRaw`SELECT set_config('app.tenant_id', ${tenantId}, true)`;
      return fn(tx as unknown as PrismaClient);
    });
  }
}
