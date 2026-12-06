# API overview — v1

Base path: /api/v1. Domain routes require Authorization: Bearer <accessToken>.

| Method | Path | Access |
|---|---|---|
| POST | /auth/register | Public |
| POST | /auth/login | Public |
| GET | /auth/me | Authenticated |
| GET, POST | /devices | Authenticated; create owner/quality_manager |
| PATCH | /devices/:id/status | owner/quality_manager |
| GET, POST | /complaints | Authenticated; create owner/quality_manager/investigator |
| PATCH | /complaints/:id/status | owner/quality_manager/investigator |
| GET, POST | /investigations | Authenticated; create owner/quality_manager/investigator |
| PATCH | /investigations/:id/status | owner/quality_manager/investigator |
| POST | /investigations/:id/evidence | owner/quality_manager/investigator |
| GET, POST | /capas | Authenticated; create owner/quality_manager |
| PATCH | /capas/:id/status | owner/quality_manager |
| GET | /audit-events | owner/quality_manager |

List endpoints support page and limit; device search accepts q and device/complaint lists accept status filters. IDs and relationships are always checked within the authenticated organization. Invalid lifecycle transitions return HTTP 409. This document describes implemented API behavior, not a regulatory submission interface.


## Post-market intelligence
- `GET /api/v1/analytics/overview?from=&to=&deviceId=` — tenant-scoped complaint, investigation and CAPA summaries for a maximum 366-day reporting window (defaults to 90 days). Device filtering applies to complaint metrics; investigation/CAPA summaries remain organization-wide.

Metrics include complaint lifecycle and severity counts, monthly complaint volume, complaint counts by device, investigation/CAPA lifecycle counts and current overdue CAPA count.

**Interpretation boundary:** Complaint counts are not complaint rates because shipped-device exposure denominators are not available. These summaries do not infer causality, reportability, patient risk, device safety or regulatory compliance. No external vigilance/reporting integration is implemented.


## Vigilance assessment workflow
- `GET /api/v1/vigilance-assessments?status=&complaintId=` and `GET /api/v1/vigilance-assessments/:id` — tenant-scoped assessment register and detail.
- `POST /api/v1/vigilance-assessments` — create a jurisdiction-specific draft linked to an organization-owned complaint.
- `PATCH /api/v1/vigilance-assessments/:id/review` — start human review.
- `PATCH /api/v1/vigilance-assessments/:id/decision` — owner/quality_manager records reportable, not_reportable or insufficient_information with a rationale and any required follow-up.
- `PATCH /api/v1/vigilance-assessments/:id/close` — owner/quality_manager closes a decision-recorded assessment with closure notes.

The lifecycle is draft → under_review → decision_recorded → closed. Unique organization-scoped constraints prevent duplicate case references and duplicate complaint/jurisdiction assessments.

**Regulatory boundary:** Decisions are explicitly human-entered. The application does not determine legal reportability, calculate jurisdictional deadlines, validate local regulations, prepare or transmit FDA/MDR/IMDRF submissions, or certify regulatory compliance. Internal case references and follow-up dates are workflow metadata only.
