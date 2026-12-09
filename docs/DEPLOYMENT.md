# ZannyChat Admin Dashboard deployment runbook

## Current deployment state

The dashboard source is merged to the `main` branch and its CI checks pass. The ZannyChat Vercel team currently has the frontend repository linked, but the GitHub integration is not yet installed with access to `Zanny001/zannychat-admin-dashboard`. Do not create a disconnected placeholder project or claim the dashboard is deployed until the repository connection succeeds.

## 1. Connect the repository to Vercel

1. In the ZannyChat Vercel team, open **Settings → Integrations → GitHub**.
2. Install or update the Vercel GitHub App and grant access to `Zanny001/zannychat-admin-dashboard`.
3. Import the repository as a new Vercel project named `zannychat-admin-dashboard`.
4. Use the repository root as the project root. Framework: Next.js. Install command: `npm ci`. Build command: `npm run build`.
5. Keep deployment protection enabled for previews if it is already part of the team policy.

## 2. Configure environment variables

Set these variables for Production, Preview and Development as appropriate:

| Variable | Value |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | `https://vithpppgyjmazxvogvno.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | The active `sb_publishable_` key from the ZannyChat Supabase project's API Keys page |
| `ZANNYCHAT_BACKEND_URL` | `https://zannychat-backend-1.onrender.com` |

The Supabase publishable key is intended for browser use. Never configure `SUPABASE_SERVICE_ROLE_KEY`, a Supabase secret key, payment credentials, webhook secrets or signing keys in this dashboard.

## 3. Configure Supabase Auth redirects

After Vercel creates the project and provides its canonical production domain:

1. In Supabase **Authentication → URL Configuration**, set the dashboard domain as the Site URL.
2. Add the exact sign-in callback/redirect URL used by the deployed app to the Redirect URLs allowlist. Include the production URL and the required preview pattern only if previews are intentionally used for staff sign-in.
3. Keep existing ZannyChat mobile/web redirect URLs; do not replace them.

## 4. Verify staff authorization

- The backend must continue to authorize the signed-in user's Supabase UUID against `LIVE_ECONOMY_ADMIN_USER_IDS`.
- The dashboard does not grant or request payout-review access.
- Confirm the authorized operator can sign in and load the LIVE economy page.
- Confirm a non-allowlisted account receives Access denied.
- Confirm an expired session requires sign-in again.
- Confirm backend outage and missing configuration render unavailable states, not zero balances or healthy indicators.
- Confirm sign-out clears the Supabase session.

## 5. Financial release gates

The dashboard may display inactive reward drafts and tier assignments after the reviewed schema migration is applied. Policy activation remains blocked until backend finance/operations verifies provider proceeds, applicable taxes, and refund/void/chargeback reconciliation end to end.

Do not set `LIVE_CREATOR_REVENUE_SETTLEMENT_READY=true` as a shortcut. Do not change `LIVE_PAYOUTS_ENABLED`, `LIVE_PAYOUT_ADMIN_USER_IDS`, or purchase gates as part of dashboard deployment.

## 6. Production acceptance

Before calling the dashboard live, verify:

- Vercel production deployment is READY and the production alias resolves to it.
- Supabase sign-in and redirect complete without a blank callback page.
- Backend authorization is enforced server-side on every protected request.
- LIVE economy rules, tiers, audit and reconciliation data are loaded from the backend.
- Platform health distinguishes liveness from database readiness.
- Browser bundles contain no service-role or provider secrets.
- Vercel runtime logs show no repeated auth/proxy errors.
