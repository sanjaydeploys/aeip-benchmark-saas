// apps/api/src/metrics/metrics.controller.ts
import { Controller, Get } from '@nestjs/common';
import { register } from 'prom-client';

@Controller('metrics')
export class MetricsController {
  @Get()
  async getMetrics(): Promise<string> {
    // Ensure default metrics are collected
    register.setDefaultLabels({ app: 'api' });
    return register.metrics();
  }
}
