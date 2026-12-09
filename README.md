# ZannyChat Admin Dashboard

A dedicated operations console for ZannyChat staff. This application is maintained separately from the mobile client and backend.

## Product direction

- Crown Aurora visual language: deep navy surfaces, restrained violet/cyan aurora accents, and subtle crown-gold highlights.
- Desktop-first responsive operations workspace with accessible mobile layouts.
- Strict server-side authorization; client-side route guards are never treated as security boundaries.
- Supabase Auth for staff identity and backend-mediated privileged operations.
- Read-only operational visibility by default; sensitive actions require explicit permissions, confirmation, and audit logging.

## Planned modules

1. Operations overview and service health
2. LIVE economy: Sparks catalogue, creator revenue policy, gift ledger, reconciliation
3. Creator management and payout verification review (separate permission)
4. LIVE moderation, reports, and safety
5. Purchase risk, refunds, and provider notifications
6. Audit trail, staff roles, and access controls

No service-role credentials or payment secrets belong in browser code. No payout or purchase gates should be enabled by the dashboard unless the backend confirms all operational prerequisites.

## Development

The initial application scaffold is being introduced through a reviewed pull request. See the repository pull requests for implementation and verification status.
