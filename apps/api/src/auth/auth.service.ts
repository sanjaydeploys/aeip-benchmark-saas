import { Injectable, UnauthorizedException } from '@nestjs/common';
import * as argon2 from 'argon2';
import * as jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  private readonly rsaPrivateKey = `-----BEGIN PRIVATE KEY-----\n...YOUR_PRIVATE_KEY_HERE...\n-----END PRIVATE KEY-----`;
  private readonly rsaPublicKey = `-----BEGIN PUBLIC KEY-----\n...YOUR_PUBLIC_KEY_HERE...\n-----END PUBLIC KEY-----`;

  async hashPassword(password: string): Promise<string> {
    return await argon2.hash(password, { type: argon2.argon2id, timeCost: 3, memoryCost: 65536, parallelism: 4 });
  }

  async verifyPassword(hash: string, password: string): Promise<boolean> {
    return await argon2.verify(hash, password);
  }

  async register(dto: RegisterDto) {
    const hashed = await this.hashPassword(dto.password);
    // TODO: persist user with hashed password, email, etc.
    return { id: uuidv4(), email: dto.email };
  }

  async login(dto: LoginDto) {
    // TODO: fetch user and hashed password from DB
    const user = { id: uuidv4(), email: dto.email, passwordHash: await this.hashPassword('dummy') };
    const valid = await this.verifyPassword(user.passwordHash, dto.password);
    if (!valid) throw new UnauthorizedException('Invalid credentials');
    const payload = { sub: user.id, email: user.email };
    const token = jwt.sign(payload, this.rsaPrivateKey, { algorithm: 'RS256', expiresIn: '15m' });
    const refreshToken = jwt.sign(payload, this.rsaPrivateKey, { algorithm: 'RS256', expiresIn: '7d' });
    // Store hashed refresh token in DB (omitted)
    return { accessToken: token, refreshToken };
  }

  async refresh(token: string) {
    try {
      const decoded = jwt.verify(token, this.rsaPublicKey, { algorithms: ['RS256'] }) as any;
      const newPayload = { sub: decoded.sub, email: decoded.email };
      const newAccess = jwt.sign(newPayload, this.rsaPrivateKey, { algorithm: 'RS256', expiresIn: '15m' });
      return { accessToken: newAccess };
    } catch (e) {
      throw new UnauthorizedException('Invalid refresh token');
    }
  }

  async logout(userId: string) {
    // Invalidate tokens by revoking in DB or cache (omitted)
    return true;
  }
}
