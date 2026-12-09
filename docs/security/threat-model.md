# Threat Model

## Overview
The AEIP SaaS platform is a multi‑tenant, cloud‑native application exposing a public REST API. The primary assets are:
- User credentials (passwords, MFA secrets)
- Access tokens (JWTs) and refresh tokens
- Tenant data isolation
- Administrative functions

## Actors
| Actor | Privileges |
|-------|------------|
| End‑User | Access own tenant resources via JWTs |
| Administrator | Manage tenants, users, roles |
| Attacker | External network, possible compromised credentials |

## Data Flow
1. User registers → password hashed with Argon2id (t=3, m=65536, p=4) stored.
2. Login → credentials verified, JWT signed with RS256 (2048‑bit RSA) issued.
3. Subsequent calls → JWT validated, tenantId extracted, tenant guard enforces isolation.
4. Refresh token flow → refresh token stored hashed with Argon2id, rotated on use.
5. MFA → TOTP via otplib, backup codes stored hashed.

## Threats & Mitigations (STRIDE)
- **Spoofing**: Use RS256 signed JWTs, JWKS cache, short token lifetimes.
- **Tampering**: Sign all tokens, validate signatures, use HMAC‑SHA256 for CSRF double‑submit cookie.
- **Repudiation**: Audit interceptor logs actions with redacted PII.
- **Information Disclosure**: No raw tokens or passwords in logs, encrypt DB at rest.
- **Denial of Service**: Rate‑limit guard with Redis sliding‑window, per‑tenant limits.
- **Elevation of Privilege**: RBAC + ABAC guard, permissions cached in Redis (5 min TTL).

## Security Controls
- Argon2id for all secret hashing.
- RSA‑2048 key rotation quarterly.
- CSRF protection on state‑changing endpoints.
- Tenant isolation guard.
- MFA required for privileged actions.
- Secure headers, CORS whitelist.

*This document will be kept up‑to‑date as the system evolves.*
