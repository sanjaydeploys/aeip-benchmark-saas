import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaClient, Prisma } from '@prisma/client';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  async onModuleInit() {
    await this.$connect();
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }

  // Attach tenantId to each query for Row Level Security
  withTenantContext<T extends PrismaClient>(tenantId: string): T {
    const middleware: Prisma.Middleware = async (params, next) => {
      if (params.model && params.args) {
        if (!params.args.where) {
          params.args.where = {};
        }
        // @ts-ignore – dynamic addition
        params.args.where['tenantId'] = tenantId;
      }
      return next(params);
    };
    this.$use(middleware);
    return this as unknown as T;
  }

  // Soft delete helper
  async softDelete(model: keyof PrismaClient, where: any) {
    // @ts-ignore dynamic model
    return (this[model] as any).update({ where, data: { deletedAt: new Date() } });
  }

  // Cursor based pagination helper
  async paginate<T>(model: keyof PrismaClient, cursor?: string, take = 20) {
    // @ts-ignore dynamic model
    const records = await (this[model] as any).findMany({
      cursor: cursor ? { id: cursor } : undefined,
      take,
      orderBy: { id: 'asc' },
    });
    return records as T[];
  }
}
