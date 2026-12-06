# Milestone 2 — Tenant-scoped quality operations

## Delivered
- Organization registration and login with per-user salted scrypt password hashes and signed, one-hour HMAC access tokens.
- Tenant-scoped membership identity and server-derived organization context; clients cannot choose the organization scope on domain APIs.
- Role gates for owner, quality manager, investigator and viewer roles.
- Organization-scoped device registry with unique device codes and status updates.
- Complaint intake and controlled triage lifecycle; complaint records accept an alias only, not reporter contact details or patient data.
- Investigation coordination, required findings before the finding-recorded state, and evidence metadata references.
- CAPA planning, ownership, due dates and effectiveness review before closure.
- Organization-scoped audit events, filtering/pagination for core list endpoints and lifecycle unit tests.

## Operational and security limitations
- Access tokens are short-lived but there is no refresh-token rotation, logout/revocation store, MFA, SSO or password reset yet. Use a production identity provider or implement those controls before deployment.
- The signing secret must be set as AUTH_SECRET in production; the built-in development fallback is not production-safe.
- Registration writes organization and owner as separate documents; use MongoDB transactions and compensating cleanup in production.
- Audit events are append-oriented by application convention, not tamper-proof or immutable against database administrators.
- Evidence is stored as metadata/reference strings only; no file upload or malware scanning is implemented.
- No regulated complaint/adverse-event determination, reportability decision, FDA/MDR/IMDRF submission, validated QMS process or ISO 13485 compliance is claimed.
- Use synthetic or pseudonymous test records only. Do not store patient, reporter contact or clinical data.
- Add database-backed authorization/concurrency tests, retention controls, secure HttpOnly cookie sessions/CSRF protection and independent security review before production use.
