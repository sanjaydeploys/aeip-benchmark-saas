import { Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { JwtStrategy } from './strategies/jwt.strategy';
import { GoogleStrategy } from './strategies/google.strategy';
import { AppleStrategy } from './strategies/apple.strategy';
import { MicrosoftStrategy } from './strategies/microsoft.strategy';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { RolesGuard } from './guards/roles.guard';
import { TenantGuard } from './guards/tenant.guard';
import { CsrfGuard } from './guards/csrf.guard';
import { RateLimitGuard } from './guards/rate-limit.guard';
import { MfaService } from './mfa/mfa.service';
import { AuditInterceptor } from './interceptors/audit.interceptor';

@Module({
  providers: [AuthService, JwtStrategy, GoogleStrategy, AppleStrategy, MicrosoftStrategy, JwtAuthGuard, RolesGuard, TenantGuard, CsrfGuard, RateLimitGuard, MfaService, AuditInterceptor],
  controllers: [AuthController],
  exports: [AuthService, JwtAuthGuard, RolesGuard, TenantGuard, CsrfGuard, RateLimitGuard, MfaService],
})
export class AuthModule {}
