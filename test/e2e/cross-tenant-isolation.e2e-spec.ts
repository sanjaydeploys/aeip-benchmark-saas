import request from 'supertest';
import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { AppModule } from '../../apps/api/src/app.module';

describe('Cross Tenant Isolation (e2e)', () => {
  let app: INestApplication;
  const tenantA = 'tenant-a';
  const tenantB = 'tenant-b';

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('tenant A cannot access tenant B resources', async () => {
    const res = await request(app.getHttpServer())
      .get(`/api/projects`)
      .set('x-tenant-id', tenantB)
      .set('Authorization', 'Bearer fake-token-for-A')
      .expect(403);
    expect(res.body.message).toContain('Forbidden');
  });
});
