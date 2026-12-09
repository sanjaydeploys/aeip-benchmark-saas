# ADR 002 – RS256 over HS256

**Status:** Accepted

**Context:**
The authentication service must issue JWTs that can be verified by multiple services without sharing a symmetric secret.

**Decision:**
Use **RS256** (RSA SHA‑256) asymmetric signing for JWTs instead of HS256.

**Reasons:**
- Private key stays on the auth server; public key can be distributed safely.
- Enables token verification by other services without exposing secret keys.
- Aligns with industry best practices for production‑grade security.

**Consequences:**
- Auth server will generate a key pair and expose the public key via JWKS endpoint.
- Consumers will validate tokens using the public key.
- Key rotation procedures must be defined.

**References:**
- https://jwt.io/
- https://auth0.com/docs/secure/tokens/json-web-tokens/signing-algorithms
