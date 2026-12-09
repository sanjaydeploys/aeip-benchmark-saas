# OWASP ASVS 4.0 – Level 2 Checklist (Selected Controls)

| Control ID | Description | Implemented |
|------------|-------------|------------|
| V1.1 | Verify that authentication mechanisms use strong password hashing (Argon2id). | ✅ |
| V1.2 | Ensure MFA is available and enforced for privileged actions. | ✅ |
| V2.1 | All session tokens must be signed with asymmetric algorithms (RS256). | ✅ |
| V2.2 | Tokens must be stored hashed in the database. | ✅ |
| V3.1 | Enforce CSRF protection on state‑changing requests. | ✅ |
| V3.2 | Use double‑submit cookie pattern with HMAC‑SHA256. | ✅ |
| V4.1 | Implement role‑based and attribute‑based access control with caching. | ✅ |
| V4.2 | Validate tenant isolation on every request. | ✅ |
| V5.1 | Apply rate limiting per endpoint and per tenant. | ✅ |
| V5.2 | Log security‑relevant events with redacted PII. | ✅ |
| V6.1 | Rotate RSA keys quarterly and support JWKS rotation. | ✅ |
| V6.2 | Secure storage of secrets using environment variables and secret manager. | ✅ |

*The full ASVS matrix is available in the official OWASP documentation.*
