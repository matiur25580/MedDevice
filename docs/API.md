# MedDevice API reference

Base path: `/api/v1`. Protected routes require `Authorization: Bearer <accessToken>`. This document describes the current Express implementation; it is not a regulatory submission interface or deployed availability guarantee.

## Health and platform metadata

| Method | Path | Authentication | Contract |
|---|---|---|---|
| GET | `/health/live` | Public | Process liveness |
| GET | `/health/ready` | Public | Reports MongoDB connection as ready/connected or not-ready/disconnected |
| GET | `/api/v1/platform` | Public | Product purpose, implemented capability identifiers, empty integrations list and explicit product boundaries |

## Identity and access

| Method | Path | Authentication | Contract |
|---|---|---|---|
| POST | `/api/v1/auth/register` | Public | Creates organization and owner account; requires organizationName, name, email and password (10–128 chars) |
| POST | `/api/v1/auth/login` | Public | Authenticates organization slug, email and password |
| GET | `/api/v1/auth/me` | Bearer | Returns current user profile within the token organization |

Passwords are hashed with scrypt and a random per-password salt. Access tokens are HMAC-SHA256 signed and expire after one hour. Roles: owner, quality_manager, investigator and viewer. There is no refresh-token rotation or revocation endpoint in the current implementation. Configure a strong `AUTH_SECRET` outside source control.

## Device registry

| Method | Path | Role | Contract |
|---|---|---|---|
| GET | `/api/v1/devices?q=&status=&page=&limit=` | Any authenticated role | Lists organization devices with bounded pagination and optional text/status filters |
| POST | `/api/v1/devices` | owner, quality_manager | Creates a device record with device code, manufacturer, model and optional family/class/market identifier |
| PATCH | `/api/v1/devices/:id/status` | owner, quality_manager | Sets active, inactive, under_review or retired status |

Device code uniqueness is organization-scoped. All device reads and mutations constrain lookup to the authenticated organization.

## Complaint intake and triage

| Method | Path | Role | Contract |
|---|---|---|---|
| GET | `/api/v1/complaints?status=&severity=&page=&limit=` | Any authenticated role | Lists organization complaints; supports status/severity filters and bounded pagination |
| POST | `/api/v1/complaints` | owner, quality_manager, investigator | Creates a complaint linked to an organization-owned device; accepts reference, summary, description, source, severity and reporter alias |
| PATCH | `/api/v1/complaints/:id/status` | owner, quality_manager, investigator | Applies the complaint lifecycle transition |

Complaint lifecycle: received → triaged → investigating/resolved → closed (only allowed transitions are accepted). Complaint severity and source are operator-entered classifications, not clinical risk or regulatory reportability determinations.

## Investigations and evidence references

| Method | Path | Role | Contract |
|---|---|---|---|
| GET | `/api/v1/investigations` | Any authenticated role | Lists organization investigations with associated complaint summary |
| POST | `/api/v1/investigations` | owner, quality_manager, investigator | Creates an investigation for an organization-owned complaint |
| PATCH | `/api/v1/investigations/:id/status` | owner, quality_manager, investigator | Advances investigation lifecycle; finding is required when recording findings |
| POST | `/api/v1/investigations/:id/evidence` | owner, quality_manager, investigator | Adds evidence label, opaque reference and kind metadata |

Investigation lifecycle: open → evidence_review → finding_recorded → completed. Evidence references are metadata only; this API does not upload, scan, store or serve file binaries.

## Corrective and preventive action (CAPA)

| Method | Path | Role | Contract |
|---|---|---|---|
| GET | `/api/v1/capas` | Any authenticated role | Lists organization CAPAs with associated complaint summary |
| POST | `/api/v1/capas` | owner, quality_manager | Creates CAPA linked to an organization-owned complaint and optional matching investigation |
| PATCH | `/api/v1/capas/:id/status` | owner, quality_manager | Advances CAPA lifecycle; effectiveness note required before closure |

CAPA lifecycle: draft → approved → in_progress → effectiveness_review → closed (effectiveness_review may return to in_progress). CAPA records do not establish verified effectiveness absent an appropriate quality-system process.

## Post-market intelligence

| Method | Path | Role | Contract |
|---|---|---|---|
| GET | `/api/v1/analytics/overview?from=&to=&deviceId=` | Any authenticated role | Returns complaint status/severity/monthly/device summaries, investigation/CAPA status summaries and overdue CAPA count |

Reporting window defaults to 90 days and is limited to 366 days. Optional device filtering applies to complaint metrics; investigation/CAPA summaries remain organization-wide. Counts are not complaint rates because shipped-device exposure denominators are unavailable. No causality, safety, reportability or compliance conclusion is inferred.

## Human vigilance assessment workflow

| Method | Path | Role | Contract |
|---|---|---|---|
| GET | `/api/v1/vigilance-assessments?status=&complaintId=` | owner, quality_manager, investigator, viewer | Lists organization assessments |
| GET | `/api/v1/vigilance-assessments/:id` | owner, quality_manager, investigator, viewer | Retrieves one organization assessment |
| POST | `/api/v1/vigilance-assessments` | owner, quality_manager, investigator | Creates jurisdiction-specific draft linked to an organization complaint |
| PATCH | `/api/v1/vigilance-assessments/:id/review` | owner, quality_manager, investigator | Moves a draft into human review |
| PATCH | `/api/v1/vigilance-assessments/:id/decision` | owner, quality_manager | Records reportable/not_reportable/insufficient_information decision and rationale; follow-up required for reportable or insufficient-information, internal tracking reference required for reportable |
| PATCH | `/api/v1/vigilance-assessments/:id/close` | owner, quality_manager | Closes a decision-recorded assessment with closure notes |

Lifecycle: draft → under_review → decision_recorded → closed. Organization-scoped unique constraints prevent duplicate complaint/jurisdiction assessments and case references.

**Regulatory boundary:** Decisions are human-entered workflow records. The application does not determine legal reportability, calculate jurisdictional deadlines, validate regulations, prepare/transmit FDA/MDR/IMDRF submissions or certify regulatory compliance.

## Audit events

| Method | Path | Role | Contract |
|---|---|---|---|
| GET | `/api/v1/audit-events?page=&limit=` | owner, quality_manager | Lists organization audit events with bounded pagination |

Audit events are application-level records and are not cryptographically immutable or tamper-proof.

## Cross-cutting security and error behavior

- Organization scope is derived from the verified access-token claims; client-supplied organization IDs are not used to select tenant scope.
- Device, complaint, investigation, CAPA and vigilance lookups are constrained by authenticated organization.
- Common errors include `UNAUTHENTICATED` (401), `FORBIDDEN` (403), `VALIDATION_ERROR` (400), `INVALID_TRANSITION` (409), resource-specific 404/409 responses and generic `INTERNAL_ERROR` (500).
- Helmet, configured-origin CORS and a 256 KB JSON body limit are enabled. Invalid JSON returns 400; oversized payloads return 413.
- Use synthetic or pseudonymous operational records only. Do not enter patient, reporter contact or clinical data.
- No regulatory submission, FDA/MDR/IMDRF, EDC, complaint portal or external evidence-storage integration is currently declared.
