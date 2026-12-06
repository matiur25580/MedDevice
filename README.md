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
