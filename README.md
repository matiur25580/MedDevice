# MedDevice

**Medical device quality and post-market surveillance operations workspace.**

MedDevice is a manufacturer-focused platform concept for coordinating device records, complaint intake, investigations, corrective actions and quality evidence across the device lifecycle.

## Milestone 1 — Enterprise foundation
- React 19 + TypeScript + Vite frontend and Express 5 + TypeScript + Mongoose API in npm workspaces.
- Runtime environment validation, structured logging with sensitive-field redaction, Helmet, explicit CORS and bounded request parsing.
- Stable API error responses, liveness/readiness endpoints and platform capability metadata.
- Responsive quality-operations dashboard shell, Dockerfiles, Docker Compose and GitHub Actions CI.

## Milestone 2 — Quality operations
- Organization registration/login, salted scrypt password hashing, signed short-lived access tokens and role-based API authorization.
- Tenant-scoped device registry, complaint intake/triage, investigation coordination, evidence references and CAPA lifecycle.
- Validated lifecycle transitions, tenant-scoped audit events, pagination/filtering and workflow tests.
- API reference and explicit security/regulatory limitations in docs/.

## API and security documentation

- [Implemented API reference](docs/API.md)
- [Security test matrix and prioritized assurance gaps](docs/security-test-matrix.md)

## Local development
1. Copy .env.example to .env and adjust values if required. Set a strong AUTH_SECRET for non-demo environments.
2. Start MongoDB with docker compose up -d mongodb, or provide your own MongoDB URI.
3. Run npm install.
4. Run npm run dev to start API and frontend concurrently.

Frontend: http://localhost:5173  
API: http://localhost:4000  
Liveness: http://localhost:4000/health/live  
Readiness: http://localhost:4000/health/ready

## Validation
- npm run typecheck
- npm test
- npm run audit
- npm run build

## Product and regulatory boundaries
This repository is an operational software prototype. Use synthetic or pseudonymous records only; do not enter patient, reporter contact or clinical data. Evidence references are metadata only. No regulatory complaint/adverse-event determination or submission, FDA/MDR/IMDRF integration, validated QMS status, ISO 13485 conformity or clinical safety claim is made. Audit events are application append-oriented, not tamper-proof. Review docs/MILESTONE-2.md before deployment.

- **M3 — Post-market intelligence:** tenant-scoped complaint severity/status trends, device-level complaint counts, investigation/CAPA lifecycle summaries and overdue CAPA visibility.

- **M4 — Vigilance assessment workflow:** complaint-linked, jurisdiction-specific human reportability review, rationale capture, follow-up planning and controlled closure.


---

## Enterprise project guide

### Product positioning
Medical device quality and regulatory teams coordinate device identity, design controls, risk files, supplier quality, CAPA, complaints and post-market surveillance.

### Capability map
- Medical device quality overview
- Device and UDI registry
- Design control history
- Risk management file
- Supplier qualification
- Manufacturing quality records
- Nonconformance and CAPA
- Complaint handling workflow
- Change control review
- Post-market surveillance
- Regulatory submission tracker
- Quality system audit explorer

### Architecture and engineering approach
Build on the repository's existing React, TypeScript, Express and MongoDB/Mongoose foundation. Keep domain rules and authorization in the API, validate untrusted input at boundaries, and preserve tenant scope and auditable workflow decisions where implemented.

### Security and operational guidance
- Keep production secrets outside source control; use managed secret injection and HTTPS.
- Apply least privilege, bounded pagination, validated lifecycle transitions and server-side authorization.
- Treat the frontend as a user-experience layer, not a security boundary.
- The feature and integration boundaries documented in the milestone notes remain authoritative.

### Quality gates
Run the repository's documented typecheck, test, lint/format and build commands before release. Verify CI against the exact commit being reviewed.

### Industry-aligned roadmap candidates
Potential future investments include SSO/MFA, lifecycle-based provisioning, event-driven integrations with retry/idempotency contracts, richer observability and service objectives, accessibility verification, retention controls, recovery exercises and threat-model review. These are candidates, not claims of delivered functionality.

## Illustrative dashboard gallery
The 12 dashboard concepts below are arranged in a **single vertical column**. All records, counts and chart values are fictional sample data. These are illustrative mockups, not captured product screenshots, live metrics or proof that every pictured workflow is implemented.

![MedDevice — 12 illustrative dashboard concepts](docs/assets/dashboard-gallery.svg)

1. **Medical device quality overview** — A concept view showing the workflow context, operational signals and review priorities for medical device quality overview.
2. **Device and UDI registry** — A concept view showing the workflow context, operational signals and review priorities for device and udi registry.
3. **Design control history** — A concept view showing the workflow context, operational signals and review priorities for design control history.
4. **Risk management file** — A concept view showing the workflow context, operational signals and review priorities for risk management file.
5. **Supplier qualification** — A concept view showing the workflow context, operational signals and review priorities for supplier qualification.
6. **Manufacturing quality records** — A concept view showing the workflow context, operational signals and review priorities for manufacturing quality records.
7. **Nonconformance and CAPA** — A concept view showing the workflow context, operational signals and review priorities for nonconformance and capa.
8. **Complaint handling workflow** — A concept view showing the workflow context, operational signals and review priorities for complaint handling workflow.
9. **Change control review** — A concept view showing the workflow context, operational signals and review priorities for change control review.
10. **Post-market surveillance** — A concept view showing the workflow context, operational signals and review priorities for post-market surveillance.
11. **Regulatory submission tracker** — A concept view showing the workflow context, operational signals and review priorities for regulatory submission tracker.
12. **Quality system audit explorer** — A concept view showing the workflow context, operational signals and review priorities for quality system audit explorer.
