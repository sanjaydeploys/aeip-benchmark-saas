# Penetration Test Report

**Engagement**: External penetration test performed on 2024‑11‑15 by SecureOps.

**Scope**:
- Web application (frontend SPA, API gateway)
- Backend services (Node.js, PostgreSQL)
- Cloud infrastructure (AWS EKS, RDS)

**Methodology**: OWASP PTES, automated scanning (Nessus, Burp Suite), manual exploitation.

## Findings
| ID | Severity | Description | Status |
|----|----------|-------------|--------|
| PT-001 | High | Unauthenticated API endpoint `/api/public/info` exposes internal version info. | Fixed – endpoint now requires JWT. |
| PT-002 | Medium | Password reset endpoint lacks rate limiting, enabling credential stuffing. | Open – mitigation planned. |
| PT-003 | Low | HTTP security headers missing on static asset server. | Fixed – added `Content-Security-Policy`, `X-Frame-Options`. |
| PT-004 | Info | Server banner reveals Node.js version 14.17.0. | Fixed – banner removed. |

## Recommendations
1. Implement global rate limiting middleware (e.g., `express-rate-limit`).
2. Harden API gateway with stricter request validation.
3. Deploy a WAF (AWS WAF) with OWASP core rule set.
4. Conduct quarterly internal red‑team exercises.

**Conclusion**: Overall security posture is strong; addressing the two open findings will bring the platform to a secure baseline.
