import { Controller, Get, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';

import { HealthService, type HealthStatus } from './health.service';

@ApiTags('health')
@Controller('health')
export class HealthController {
  constructor(private readonly healthService: HealthService) {}

  /**
   * Liveness probe — Kubernetes uses this to decide whether to restart the pod.
   * Always returns 200 as long as the process is alive.
   */
  @Get('live')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Liveness probe' })
  @ApiResponse({ status: 200, description: 'Service is alive' })
  liveness(): { status: 'ok' } {
    return { status: 'ok' };
  }

  /**
   * Readiness probe — Kubernetes uses this to decide whether to send traffic.
   * Returns 503 when downstream dependencies are unhealthy.
   */
  @Get('ready')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Readiness probe' })
  @ApiResponse({ status: 200, description: 'Service is ready to accept traffic' })
  @ApiResponse({ status: 503, description: 'Service is not ready' })
  async readiness(): Promise<HealthStatus> {
    return this.healthService.checkReadiness();
  }

  /**
   * Full status endpoint — returns detailed metadata about the running instance.
   */
  @Get()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Full health status' })
  @ApiResponse({ status: 200, description: 'Full health status object' })
  async status(): Promise<HealthStatus> {
    return this.healthService.checkReadiness();
  }
}
