import { Test, type TestingModule } from '@nestjs/testing';
import { describe, it, expect, beforeEach } from 'vitest';

import { HealthController } from './health.controller';
import { HealthService } from './health.service';

describe('HealthController', () => {
  let controller: HealthController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [HealthController],
      providers: [HealthService],
    }).compile();

    controller = module.get<HealthController>(HealthController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('liveness() returns { status: "ok" }', () => {
    expect(controller.liveness()).toEqual({ status: 'ok' });
  });

  it('readiness() returns a valid HealthStatus', async () => {
    const result = await controller.readiness();
    expect(result.status).toBe('ok');
    expect(result.checks.database).toBe('ok');
    expect(result.checks.redis).toBe('ok');
    expect(typeof result.uptime).toBe('number');
    expect(result.timestamp).toMatch(/^\d{4}-\d{2}-\d{2}T/);
  });

  it('status() returns a valid HealthStatus', async () => {
    const result = await controller.status();
    expect(result.status).toBe('ok');
    expect(result.environment).toBeDefined();
    expect(result.version).toBeDefined();
  });
});
