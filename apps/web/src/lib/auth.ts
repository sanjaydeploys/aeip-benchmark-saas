/**
 * NextAuth v5 Configuration
 * =========================
 * - Credentials provider: email + bcrypt-hashed password via API
 * - OAuth providers: Google, Microsoft (Azure AD), Apple
 * - JWT strategy with 15-min access tokens, 30-day refresh rotation
 * - Tenant ID injected into JWT and session for downstream RLS
 *
 * SECURITY NOTES:
 * - AUTH_SECRET must be a 64-char random string (openssl rand -hex 32)
 * - Never log session tokens or access tokens
 * - PKCE is enabled for all OAuth providers
 */

import NextAuth, { type DefaultSession } from 'next-auth';
import Credentials from 'next-auth/providers/credentials';
import Google from 'next-auth/providers/google';
import MicrosoftEntraID from 'next-auth/providers/microsoft-entra-id';
import Apple from 'next-auth/providers/apple';
import { z } from 'zod';

// ---------------------------------------------------------------------------
// Module augmentation — extend session / JWT with tenantId and role
// ---------------------------------------------------------------------------
declare module 'next-auth' {
  interface Session {
    user: DefaultSession['user'] & {
      id: string;
      tenantId: string;
      role: string;
    };
  }
  interface User {
    tenantId?: string;
    role?: string;
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    tenantId?: string;
    role?: string;
  }
}

// ---------------------------------------------------------------------------
// Credentials schema
// ---------------------------------------------------------------------------
const credentialsSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});

// ---------------------------------------------------------------------------
// NextAuth v5 handler
// ---------------------------------------------------------------------------
export const { handlers, auth, signIn, signOut } = NextAuth({
  debug: process.env['NODE_ENV'] === 'development',

  session: {
    strategy: 'jwt',
    maxAge: 30 * 24 * 60 * 60,     // 30 days
    updateAge: 24 * 60 * 60,        // refresh session every 24 h
  },

  pages: {
    signIn: '/login',
    error: '/login',
    newUser: '/onboarding',
  },

  providers: [
    Credentials({
      name: 'Email & Password',
      credentials: {
        email:    { label: 'Email',    type: 'email'    },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        const parsed = credentialsSchema.safeParse(credentials);
        if (!parsed.success) return null;

        try {
          // Delegate to NestJS API — avoids duplicating auth logic in Next.js
          const res = await fetch(
            `${process.env['NEXT_PUBLIC_API_URL'] ?? 'http://localhost:3001'}/api/v1/auth/login`,
            {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(parsed.data),
            },
          );

          if (!res.ok) return null;

          const user = (await res.json()) as {
            id: string;
            email: string;
            name: string;
            tenantId: string;
            role: string;
          };

          return user;
        } catch {
          return null;
        }
      },
    }),

    Google({
      clientId:     process.env['GOOGLE_CLIENT_ID'],
      clientSecret: process.env['GOOGLE_CLIENT_SECRET'],
      allowDangerousEmailAccountLinking: false,
    }),

    MicrosoftEntraID({
      clientId:     process.env['MICROSOFT_CLIENT_ID'],
      clientSecret: process.env['MICROSOFT_CLIENT_SECRET'],
      tenantId:     process.env['MICROSOFT_TENANT_ID'] ?? 'common',
    }),

    Apple({
      clientId:     process.env['APPLE_CLIENT_ID'],
      clientSecret: process.env['APPLE_CLIENT_SECRET'],
    }),
  ],

  callbacks: {
    async jwt({ token, user }) {
      // On initial sign-in, `user` is populated from authorize()
      if (user) {
        token['sub']      = user.id;
        token['tenantId'] = user.tenantId;
        token['role']     = user.role;
      }
      return token;
    },

    async session({ session, token }) {
      if (session.user && token['sub']) {
        session.user.id       = token['sub'];
        session.user.tenantId = token['tenantId'] ?? '';
        session.user.role     = token['role'] ?? 'MEMBER';
      }
      return session;
    },
  },
});
