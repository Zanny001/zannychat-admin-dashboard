# ZannyChat Admin Dashboard

A dedicated operations console for ZannyChat staff. This application is maintained separately from the mobile client and backend.

## Product direction

- Crown Aurora visual language: deep navy surfaces, restrained violet/cyan aurora accents, and subtle crown-gold highlights.
- Responsive operations workspace with accessible mobile layouts.
- Supabase Auth identity verification followed by backend authorization against the existing LIVE economy administrator allowlist.
- Backend-mediated privileged operations; no service-role key in browser code.
- Payout review remains a separate permission from LIVE economy administration.

## Implemented foundation

- Next.js 16 + TypeScript application shell.
- Secure staff sign-in and sign-out using Supabase SSR cookies.
- Backend authorization on every protected page and API request.
- LIVE economy read views for policy rules, creator tiers, audit history and aggregate reconciliation.
- Staff-reviewed 77% high-performing and 80% elite creator tier assignment; standard remains 75%.
- Same-origin checks for browser mutations and explicit confirmation for policy activation.
- CI: dependency audit, typecheck, lint, contract tests and production build.

## Environment

Copy `.env.example` and configure:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (preferred; legacy `NEXT_PUBLIC_SUPABASE_ANON_KEY` remains supported)
- `ZANNYCHAT_BACKEND_URL` (server-side backend URL)

The signed-in user's Supabase access token is forwarded server-to-server to the backend. Never configure a service-role key in this application, including server-only environment variables.

## Security and deployment

See [SECURITY.md](./SECURITY.md) and the [deployment runbook](./docs/DEPLOYMENT.md). Do not deploy an operational dashboard until environment values are configured in the hosting provider and the security checks pass. Payout review is not exposed by the LIVE economy proxy.
