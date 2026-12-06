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
