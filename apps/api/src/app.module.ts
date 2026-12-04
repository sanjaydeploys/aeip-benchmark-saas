import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

import { HealthModule } from './health/health.module';

/**
 * AppModule — root module for the AEIP Benchmark SaaS API.
 *
 * Feature modules (Auth, Users, Tenants, Projects, Tasks, Files,
 * Notifications, AuditLog) are added by downstream agents once their
 * domain schemas and services are implemented.
 */
@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env.local', '.env'],
      expandVariables: true,
    }),
    HealthModule,
  ],
})
export class AppModule {}
