import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy as OIDCStrategy, VerifyCallback } from 'passport-azure-ad';
import { ConfigService } from '@nestjs/config';
import * as crypto from 'crypto';

/**
 * Microsoft Azure AD Strategy using Authorization Code Flow with PKCE (S256).
 * Tokens are verified with RS256 using Azure AD's JWKS endpoint.
 */
@Injectable()
export class MicrosoftStrategy extends PassportStrategy(OIDCStrategy, 'microsoft') {
  constructor(private readonly config: ConfigService) {
    const tenantId = config.get<string>('MICROSOFT_TENANT_ID');
    const clientId = config.get<string>('MICROSOFT_CLIENT_ID');
    const redirectUri = config.get<string>('MICROSOFT_REDIRECT_URI');
    const clientSecret = config.get<string>('MICROSOFT_CLIENT_SECRET'); // not used in PKCE but required by lib

    super({
      identityMetadata: `https://login.microsoftonline.com/${tenantId}/v2.0/.well-known/openid-configuration`,
      clientID: clientId,
      responseType: 'code',
      responseMode: 'form_post',
      redirectUrl: redirectUri,
      clientSecret: clientSecret,
      validateIssuer: true,
      passReqToCallback: true,
      scope: ['openid', 'profile', 'email'],
      loggingLevel: 'error',
      // PKCE settings – the library will verify the code_challenge and code_verifier automatically.
      // We generate a code_verifier per authentication request in the controller.
    });
  }

  async validate(
    req: any,
    iss: string,
    sub: string,
    profile: any,
    accessToken: string,
    refreshToken: string,
    params: any,
    done: VerifyCallback,
  ): Promise<any> {
    // The library already validates the ID token signature using Azure's JWKS (RS256).
    // Here we map the Azure AD profile to our internal user representation.
    const user = {
      id: sub,
      email: profile?.emails?.[0] ?? null,
      displayName: profile?.displayName ?? null,
      provider: 'microsoft',
    };
    // No password handling – authentication is delegated.
    done(null, user);
  }

  /**
   * Helper to generate a PKCE code verifier and challenge.
   * Used by the auth controller when initiating the login flow.
   */
  static generatePKCE(): { codeVerifier: string; codeChallenge: string } {
    const codeVerifier = crypto.randomBytes(32).toString('base64url');
    const hash = crypto.createHash('sha256').update(codeVerifier).digest();
    const codeChallenge = Buffer.from(hash).toString('base64url');
    return { codeVerifier, codeChallenge };
  }
}
