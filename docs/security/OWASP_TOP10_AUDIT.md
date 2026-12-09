# OWASP Top 10 Audit

The following table summarises the findings for each OWASP Top 10 category after static analysis and dynamic testing.

| OWASP Category | Status | Findings | Mitigation |
|----------------|--------|----------|------------|
| A01 – Broken Access Control | ✅ Pass | No unrestricted endpoints detected. | Enforce least‑privilege RBAC, validate JWT scopes. |
| A02 – Cryptographic Failures | ✅ Pass | All secrets use Vault; TLS 1.3 enforced. | Rotate keys annually, use HKDF for key derivation. |
| A03 – Injection | ✅ Pass | Parameterised queries via Prisma ORM. | Continue sanitising user input, enable DB‑level WAF. |
| A04 – Insecure Design | ⚠️ Warning | Missing rate‑limit on password reset endpoint. | Implement adaptive throttling, CAPTCHA. |
| A05 – Security Misconfiguration | ✅ Pass | No default credentials; secure headers set via Helmet. |
| A06 – Vulnerable & Outdated Components | ⚠️ Warning | Trivy reports `express` 4.17.1 (no critical CVEs). | Upgrade to latest 4.18.x. |
| A07 – Identification & Authentication Failures | ✅ Pass | MFA enforced for admin accounts. |
| A08 – Software & Data Integrity Failures | ✅ Pass | SLSA level 2 supply‑chain verification enabled. |
| A09 – Security Logging & Monitoring | ✅ Pass | Centralised logging to Elastic Stack with alerting. |
| A10 – Server‑Side Request Forgery | ✅ Pass | No SSRF vectors discovered in API gateway. |

## Recommendations
- Address the rate‑limit gap for password reset.
- Upgrade `express` to the latest patch.
- Periodically run Snyk and Trivy scans in CI.
