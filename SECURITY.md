# Security model

This repository is a browser-facing operations UI. It is not a trusted execution environment.

## Independent administrator authentication

- Administrator credentials are stored only in the backend environment as salted scrypt hashes.
- The backend signs short-lived admin bearer tokens; the dashboard stores them only in an HttpOnly cookie with SameSite=Strict and Secure in production.
- The browser never receives the backend token through JavaScript-readable session state and never sends it directly to the API.
- The dashboard proxies protected requests server-side; the backend verifies token signature, issuer, audience, expiry and current enabled-account status on every request.
- A separate internal administrator UUID is used only as an audit actor and must already be explicitly allowed by the LIVE economy administrator allowlist.
- Supabase Auth is not used for admin login.

## Operational controls

- Login is rate limited at the backend.
- Mutating dashboard routes enforce same-origin requests.
- Browser code never receives a service-role key, password hash or signing secret.
- The LIVE economy proxy does not expose payout-review routes. Payout review remains a separate permission.
- Financial mutations are validated by the backend, require explicit activation confirmation, and write to append-only audit records.
- Reconciliation indicators are server-derived. Missing backend data is shown as unavailable, never as healthy.

## Required deployment checks

- Configure ADMIN_AUTH_JWT_SECRET and ADMIN_AUTH_USERS only in Render backend environment settings.
- Configure only ZANNYCHAT_BACKEND_URL in Vercel dashboard environment settings.
- Verify correct login, invalid-password rejection, disabled-account rejection, session expiry, logout, same-origin mutation rejection and backend outage handling before enabling staff operations.
- Keep purchase and payout environment gates unchanged. This login does not grant payout-review permission.
