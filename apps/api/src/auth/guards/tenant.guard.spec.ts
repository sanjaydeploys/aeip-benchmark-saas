import { ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { TenantGuard } from './tenant.guard';

describe('TenantGuard', () => {
  let guard: TenantGuard;
  let context: ExecutionContext;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [TenantGuard],
    }).compile();
    guard = module.get<TenantGuard>(TenantGuard);
    context = {
      switchToHttp: () => ({
        getRequest: () => ({ user: { tenantId: 'tenantA' } }),
      }),
      getHandler: () => null,
      getClass: () => null,
      // other methods not used
    } as any;
  });

  it('should allow access when tenant matches', () => {
    const req = { params: { tenantId: 'tenantA' } };
    (context.switchToHttp().getRequest as any) = () => req;
    expect(guard.canActivate(context)).toBe(true);
  });

  it('should forbid when tenant mismatches', () => {
    const req = { params: { tenantId: 'tenantB' } };
    (context.switchToHttp().getRequest as any) = () => req;
    expect(() => guard.canActivate(context)).toThrow(ForbiddenException);
  });
});
