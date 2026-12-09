import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import * as jwt from 'jsonwebtoken';
import * as NodeCache from 'node-cache';
import axios from 'axios';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  private readonly jwksCache = new NodeCache({ stdTTL: 3600 }); // 1 hour TTL

  constructor() {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      algorithms: ['RS256'],
    });
  }

  private async getPublicKey(kid: string): Promise<string> {
    const cached = this.jwksCache.get<string>(kid);
    if (cached) return cached;
    const jwksUrl = process.env.JWKS_URL;
    const { data } = await axios.get(jwksUrl);
    const key = data.keys.find((k: any) => k.kid === kid);
    if (!key) throw new Error('Unable to find matching JWK');
    const pubKey = `-----BEGIN PUBLIC KEY-----\n${key.x5c[0]}\n-----END PUBLIC KEY-----`;
    this.jwksCache.set(kid, pubKey);
    return pubKey;
  }

  async validate(payload: any) {
    // payload already verified by passport-jwt using provided secretOrKeyResolver
    return { sub: payload.sub, email: payload.email, roles: payload.roles };
  }

  // Override to provide dynamic key resolver
  async secretOrKeyProvider(request: any, rawJwtToken: any, done: any) {
    const decoded = jwt.decode(rawJwtToken, { complete: true }) as any;
    const kid = decoded?.header?.kid;
    if (!kid) return done(new Error('Missing kid'), null);
    try {
      const pubKey = await this.getPublicKey(kid);
      done(null, pubKey);
    } catch (err) {
      done(err, null);
    }
  }
}
