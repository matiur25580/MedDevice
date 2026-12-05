# MedDevice

**Medical device quality and post-market surveillance operations workspace.**

MedDevice is a manufacturer-focused platform concept for coordinating device records, complaint intake, investigations, corrective actions and quality evidence across the device lifecycle.

## Milestone 1 — Enterprise foundation
- React 19 + TypeScript + Vite frontend and Express 5 + TypeScript + Mongoose API in npm workspaces.
- Runtime environment validation, structured logging with sensitive-field redaction, Helmet, explicit CORS and bounded request parsing.
- Stable API error responses, liveness/readiness endpoints and platform capability metadata.
- Responsive quality-operations dashboard shell, Dockerfiles, Docker Compose and GitHub Actions CI.
- API foundation tests and architecture documentation.

## Local development
1. Copy .env.example to .env and adjust values if required.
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
This repository is an operational software prototype. The initial milestone does not implement regulated complaint handling, adverse-event reporting, device traceability, investigations, CAPA or regulatory submissions. Do not enter patient, reporter or other personal/clinical data. No regulatory compliance, ISO 13485 conformity, FDA/IMDRF reporting capability, validated QMS status or clinical safety claim is made.
