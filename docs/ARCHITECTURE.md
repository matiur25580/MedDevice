# MedDevice architecture

## Milestone 1 foundation
- npm workspaces host a React 19 + TypeScript + Vite frontend and Express 5 + TypeScript API.
- Mongoose is the persistence integration boundary; database readiness is reported separately from process liveness.
- Zod validates runtime environment configuration.
- Helmet, explicit CORS, bounded JSON parsing, stable error envelopes and Pino redaction establish an API security baseline.
- Dockerfiles, Compose and GitHub Actions provide repeatable local infrastructure and CI.

## Product direction
MedDevice is intended to support medical-device quality and post-market surveillance operations: device master records, complaint intake, investigation coordination, corrective/preventive action workflows and traceable evidence references.

## Explicit scope limits
Milestone 1 does not implement device, complaint, adverse-event, investigation or CAPA domain workflows. No real patient or reporter data should be stored. No regulatory reporting, authority integrations, clinical decision support, validated software, QMS certification or compliance status is claimed. Later milestones must treat privacy, access control, auditability, retention and evidence integrity as design requirements, not assumed capabilities.
