import { Test, TestingModule } from '@nestjs/testing';
import { AuthService } from '../../src/auth/auth.service';
import { JwtService } from '@nestjs/jwt';

describe('AuthService', () => {
  let service: AuthService;
  const mockJwt = { sign: jest.fn().mockReturnValue('token') } as unknown as JwtService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [AuthService, { provide: JwtService, useValue: mockJwt }],
    }).compile();

    service = module.get<AuthService>(AuthService);
  });

  it('should generate token', () => {
    const token = service.generateToken({ userId: '123' } as any);
    expect(token).toBe('token');
    expect(mockJwt.sign).toHaveBeenCalled();
  });
});
