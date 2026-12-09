# ZannyChat Admin Dashboard

A dedicated operations console for ZannyChat staff, maintained separately from the mobile client and application backend.

## Product direction

- Crown Aurora visual language: deep navy surfaces, restrained violet/cyan aurora accents, and subtle crown-gold highlights.
- Responsive operations workspace with accessible mobile layouts.
- Independent administrator credentials verified by the ZannyChat backend; no Supabase Auth login is used.
- Backend-mediated privileged operations; no service-role key or admin password is exposed to browser code.
- Payout review remains a separate permission from LIVE economy administration.

## Implemented foundation

- Next.js 16 + TypeScript application shell.
- Dedicated administrator email/password login and sign-out.
- Secure HttpOnly, Secure-in-production, SameSite=Strict session cookie.
- Backend-signed two-hour admin sessions; password hashes use scrypt.
- Backend authorization on every protected page and API request.
- LIVE economy read views for policy rules, creator tiers, audit history and aggregate reconciliation.
- Staff-reviewed 77% high-performing and 80% elite creator tier assignment; standard remains 75%.
- Same-origin checks for browser mutations and explicit confirmation for policy activation.
- CI: dependency audit, typecheck, lint, contract tests and production build.

## Environment

The dashboard needs only the server-side variable ZANNYCHAT_BACKEND_URL.

The backend requires ADMIN_AUTH_JWT_SECRET and ADMIN_AUTH_USERS. See the independent admin authentication setup in the backend repository for password hash generation and account configuration. Do not place these backend secrets in Vercel.

## Security and deployment

See SECURITY.md and the deployment runbook. The new login must not be enabled until the backend credentials are configured and both backend and dashboard CI checks pass. Payout review is not exposed by the LIVE economy proxy.
