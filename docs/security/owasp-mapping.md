# OWASP Top 10 Mapping

| OWASP Top 10 | Relevant Controls in AEIP SaaS |
|--------------|--------------------------------|
| A01:2021 – Broken Access Control | RBAC/ABAC guard, tenant guard, Redis permission cache |
| A02:2021 – Cryptographic Failures | Argon2id hashing, RS256 JWT signing, HMAC‑SHA256 CSRF token |
| A03:2021 – Injection | Use parameterised queries (ORM), input validation via class‑validator |
| A04:2021 – Insecure Design | Threat model documented, defense‑in‑depth layers |
| A05:2021 – Security Misconfiguration | Secure headers, CORS whitelist, key rotation schedule |
| A06:2021 – Vulnerable and Outdated Components | Dependencies pinned, regular npm audit |
| A07:2021 – Identification & Authentication Failures | Argon2id passwords, MFA, OAuth2 PKCE strategies |
| A08:2021 – Software and Data Integrity Failures | Signed JWTs, audit logs, CI/CD scans |
| A09:2021 – Security Logging & Monitoring | Audit interceptor, redacted logs, alerting hooks |
| A10:2021 – Server‑Side Request Forgery | External calls limited, validated URLs for OAuth redirects |

*This mapping will be reviewed each sprint to ensure coverage.*
