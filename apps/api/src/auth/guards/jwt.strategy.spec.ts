import { JwtStrategy } from './jwt.strategy';
import { PassportStrategy } from '@nestjs/passport';
import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { UnauthorizedException } from '@nestjs/common';

describe('JwtStrategy', () => {
  let strategy: JwtStrategy;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        JwtStrategy,
        {
          provide: ConfigService,
          useValue: { get: () => 'test-secret' },
        },
      ],
    }).compile();
    strategy = module.get<JwtStrategy>(JwtStrategy);
  });

  it('should validate a valid payload', async () => {
    const payload = { sub: 'user1', tenantId: 'tenantA' } as any;
    const result = await (strategy as any).validate(payload);
    expect(result).toEqual(payload);
  });

  it('should throw when payload missing sub', async () => {
    const payload = { tenantId: 'tenantA' } as any;
    await expect((strategy as any).validate(payload)).rejects.toThrow(UnauthorizedException);
  });
});
