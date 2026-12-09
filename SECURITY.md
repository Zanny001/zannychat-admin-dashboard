# Security model

This repository is a browser-facing operations UI. It is not a trusted execution environment.

## Implemented controls

- Supabase SSR verifies the user identity server-side; the backend independently checks the authenticated user's UUID against the LIVE economy administrator allowlist.
- Protected pages and API routes re-check staff authorization. A client-side role flag is never trusted.
- Browser code uses only the public Supabase publishable key (preferred) or legacy anon key. No service-role, payment, webhook, or signing secrets are included.
- Mutating API routes reject cross-origin requests and forward the authenticated user's access token to the backend.
- The LIVE economy proxy does not expose payout-review routes. Payout review remains a separate permission.
- Financial mutations are validated by the backend, require explicit activation confirmation, and write to append-only audit records.
- Reconciliation indicators are server-derived. Missing backend data is shown as unavailable, never as healthy.
- The UI does not fabricate financial metrics, simulate transfers, or display bank account/identity document data.

## Required deployment checks

- Set the three values in `.env.example` in the hosting provider. The Supabase anon/publishable key is public; never set a service-role key.
- Configure the deployed dashboard URL in Supabase Auth redirect/site URL settings.
- Confirm the intended staff UUID is present in `LIVE_ECONOMY_ADMIN_USER_IDS` on the backend. Do not add it to payout-review allowlists unless separately authorized.
- Verify login, expired-session refresh, denied-user behavior, logout, same-origin mutation rejection, and backend outage handling before enabling staff operations.
- Keep purchase and payout environment gates unchanged until their independent provider setup and end-to-end tests are complete.
