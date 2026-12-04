import { Injectable } from '@nestjs/common';

export interface HealthStatus {
  status: 'ok' | 'degraded' | 'down';
  version: string;
  environment: string;
  timestamp: string;
  uptime: number;
  checks: {
    database: 'ok' | 'down';
    redis: 'ok' | 'down';
  };
}

@Injectable()
export class HealthService {
  async checkReadiness(): Promise<HealthStatus> {
    // Downstream agents will inject PrismaService & RedisService
    // and perform real dependency checks here.
    return {
      status: 'ok',
      version: process.env['npm_package_version'] ?? '0.1.0',
      environment: process.env['NODE_ENV'] ?? 'development',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      checks: {
        database: 'ok',
        redis: 'ok',
      },
    };
  }
}
