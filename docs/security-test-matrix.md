# MedDevice security test matrix

This matrix distinguishes automated evidence from outstanding assurance work. A gap is not proof of a vulnerability.

## Automated evidence

| Area | Existing tests | Limitation |
|---|---|---|
| HTTP foundation | Liveness, readiness disconnected state, platform metadata, stable 404 and malformed JSON | No connected-database readiness integration test |
| Authentication | Analytics and vigilance endpoints reject unauthenticated requests | Existing coverage was narrow; expanded route-level unauthenticated checks are added in this change |
| Vigilance workflow | Unit tests cover forward transitions and reject invalid transitions | Does not prove database persistence, tenant isolation or role matrix |
| Domain lifecycle | Complaint, investigation and CAPA transition rules are implemented | Full lifecycle integration coverage remains incomplete |

## Prioritized assurance gaps

### P0 — before production use
- Two-organization isolation tests for devices, complaints, investigations, evidence references, CAPAs, analytics, vigilance assessments and audit events.
- Role matrix for owner, quality_manager, investigator and viewer across every read/write endpoint, including owner/quality_manager-only decision, closure and audit operations.
- Access-token expiry, tampering, malformed claims, secret rotation and role-claim downgrade tests.
- Account deactivation/session invalidation and access-token revocation strategy; no revocation/refresh mechanism currently exists.
- Race/concurrency tests for complaint/investigation/CAPA/vigilance transitions and unique case/reference constraints.
- Privacy and threat-model review before accepting any patient, reporter-identifying or clinical information; current intended boundary prohibits it.
- Independent assessment of human reportability workflow and jurisdiction-specific SOPs before any regulatory use.

### P1 — high-value workflow assurance
- Cross-tenant reference rejection when creating complaints, investigations, CAPAs and vigilance assessments.
- Viewer write denial and investigator/quality_manager privilege boundary tests.
- Vigilance decision schema tests: minimum rationale, follow-up date for reportable/insufficient information, tracking reference for reportable decisions, and closure notes.
- CAPA effectiveness-note requirement, complaint lifecycle and finding-required investigation transitions.
- Device status/organization uniqueness, malformed ObjectId handling and pagination/filter validation.
- Audit actor/organization attribution and exclusion of credentials/tokens or unnecessary sensitive payloads.
- Analytics date range boundaries, tenant/device filter correctness and overdue CAPA calculation.
- Registration/login duplicate handling, account enumeration, brute-force and rate-limiting tests.

### P2 — operational hardening
- Refresh-token rotation/revocation and secure browser session storage with HttpOnly/Secure/SameSite cookies and CSRF protections if cookie auth is introduced.
- Managed secret injection/rotation, structured log redaction verification and request correlation.
- MongoDB transaction strategy for multi-document writes and paired audit events.
- Retention/deletion policy, backup/restore exercises, dependency/container scanning and security monitoring.
- Evidence storage boundary: malware scanning, access-controlled object storage, retention and signed retrieval links before binary uploads are introduced.

## Validation

Run `npm run typecheck`, `npm test`, `npm run audit` and `npm run build` at repository root. CI evidence applies only to the exact PR head commit. No deployment, regulatory submission, validated QMS status or compliance certification is implied.


## Current-account authorization regression coverage

- Protected requests resolve the account by both user ID and organization ID after validating the signed access token.
- Current database roles are used for authorization, so downgrading a role immediately removes write permissions even when an older access token remains valid.
- Deleting an account invalidates its previously issued access token on the next protected request.
- CI provisions MongoDB 8 and runs these integration checks against a real database.
