# Security model

This repository is a browser-facing operations UI. It is not a trusted execution environment.

## Non-negotiable controls

- Never place Supabase service-role keys, payment provider secrets, private signing keys, or webhook secrets in browser bundles or public-prefixed environment variables.
- Never authorize staff based on a client-side role flag, local storage, URL parameter, or editable user metadata.
- Every privileged request must be authenticated and authorized by the backend using a server-verified identity and a narrowly scoped permission.
- Payout review access is separate from LIVE economy administration access.
- All financial mutations require server-side validation, idempotency, explicit confirmation, and append-only audit records.
- Readiness indicators must be derived from server-reported checks. Missing data is not a healthy state.
- The UI must not invent metrics, simulate successful transfers, or expose raw bank account or identity data.

## Release gate

Do not deploy an operational dashboard until server-side session validation, staff role/permission mapping, CSRF/origin protections for mutations, secure session handling, and route-level authorization tests are implemented and verified.
