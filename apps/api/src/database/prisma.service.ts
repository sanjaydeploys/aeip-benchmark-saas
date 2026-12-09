import { Injectable, OnModuleDestroy, OnModuleInit, BadRequestException } from '@nestjs/common';
import { PrismaClient, Prisma } from '@prisma/client';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  async onModuleInit() {
    await this.$connect();
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }

  async withTenantContext<T>(tenantId: string, fn: () => Promise<T>): Promise<T> {
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(tenantId)) {
      throw new BadRequestException('Invalid tenantId format');
    }
    return this.$transaction(async (tx) => {
      await tx.$executeRawUnsafe(`SET LOCAL app.tenant_id = '${tenantId}'`);
      return fn();
    });
  }

  async softDelete<T extends keyof PrismaClient>(model: T, where: Prisma.Enumerable<Prisma.SelectSubset<any, any>>): Promise<any> {
    // @ts-ignore generic handling
    return (this as any)[model].update({
      where,
      data: { deletedAt: new Date() } as any,
    });
  }

  async paginate<T>(args: {
    where?: any;
    orderBy?: any;
    take: number;
    cursor?: { id: string };
  }) {
    const items = await (this as any).findMany({
      ...args,
      take: args.take + 1,
      ...(args.cursor ? { cursor: args.cursor, skip: 1 } : {}),
    });
    const hasMore = items.length > args.take;
    return {
      items: hasMore ? items.slice(0, -1) : items,
      nextCursor: hasMore ? items[items.length - 2]?.id : null,
    };
  }
}
