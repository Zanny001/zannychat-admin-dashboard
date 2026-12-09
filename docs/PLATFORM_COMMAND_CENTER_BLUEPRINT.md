# ZannyChat Admin — Platform Command Centre Blueprint

Status: product architecture baseline; implementation must be delivered incrementally behind backend-enforced permissions.

## Product standard

ZannyChat Admin is an internal operations product, not a marketing website or a collection of decorative charts. Its primary jobs are to:
- observe platform health and activity using trustworthy, timestamped data;
- find and investigate users, creators, content, LIVE sessions, transactions and incidents;
- execute narrowly scoped, reversible where possible, audited operational actions;
- route sensitive or financial actions through explicit approval workflows;
- show the outcome of every action and preserve an append-only audit trail.

Visual direction: Crown Aurora — deep ink/navy foundations, restrained violet-to-cyan light, carefully limited crown-gold accents, high-contrast typography, dense but readable data surfaces, responsive desktop-first command layouts and usable mobile fallback. Avoid generic template dashboards, oversized empty hero sections, fake metrics, and decorative controls that do nothing.

## Global application shell

- Persistent left navigation grouped by operational domain, with collapsible groups and clear active state.
- Global command/search palette for users, creators, reports, LIVE rooms, transactions and admin destinations.
- Global date/time range, environment indicator, system status, notification/inbox entry and current staff identity.
- Page-level breadcrumbs, contextual filters, saved views where useful, keyboard-accessible tables and clear empty/loading/error states.
- Mobile layout uses a compact navigation drawer and prioritizes urgent queues and lookup workflows.

## Information architecture

### 1. Command overview
- Verified platform KPIs: DAU/WAU/MAU, registrations, active sessions, message/call/LIVE activity, revenue and safety queue counts.
- Trends with selectable periods and clear metric definitions.
- Operational pulse: API, database, realtime, media, storage, payment providers, background jobs and webhook delivery.
- Priority inbox: unresolved reports, payout exceptions, payment discrepancies, LIVE incidents and service alerts.
- Every metric must come from a documented backend source; unavailable data is shown as unavailable, never as zero.

### 2. People
- User directory with search, filters, pagination and profile investigation.
- Account state, verification, country/locale, creation and activity history, risk flags and support context, subject to privacy and role access.
- Controlled actions: suspend, restore, restrict, warn or close account only when a dedicated backend endpoint, reason capture, confirmation and audit event exist.
- Creator directory, eligibility, creator health and tier history.

### 3. Trust & Safety
- Report inbox for users, profiles, messages, channels and LIVE sessions.
- Severity/priority, queue assignment, SLA, evidence access with privacy controls, case notes and escalation.
- Moderation actions with reason codes, duration, scope, appeal/reversal path and immutable audit records.
- Abuse/spam signals and repeat-offender context; human review for consequential enforcement.
- Policy/rule configuration with staged rollout and rollback where supported.

### 4. LIVE operations
- Live room directory and live session detail: host, participants, mode, region, health, moderation state and lifecycle.
- Guest requests, room reports, room termination and participant removal only through explicit server-side controls.
- Events, battles/PK, gifts, catalogue, creator tools and replay/egress health.
- Creator performance and eligibility views backed by production data.

### 5. Finance & economy
- Sparks catalogue and purchase verification health.
- Gift economy, creator earnings, provider fees, refunds, disputes, ledger and reconciliation.
- Creator share policy and tier assignments with immutable snapshots and change audit.
- Payout review isolated behind a separate permission, maker-checker approvals, transfer status and reconciliation.
- No manual balance editing or payout execution from a generic admin role.

### 6. Communications & content
- Channels and discovery oversight, reported content, featured/editorial placements and announcements.
- Push notification campaigns with audience preview, consent checks, staged send and delivery analytics.
- Content actions must have ownership checks, preview and audit.

### 7. Calls & realtime
- Audio/video/group-call health, call failures, ICE/TURN diagnostics, LiveKit status, replay/egress and regional reliability.
- Searchable sanitized diagnostics; no access to private call content by default.

### 8. Support & investigations
- Support case queue, linked user/transaction/report context, internal notes and assignment.
- Structured investigation timeline joining relevant audit, auth, payment and service events without exposing secrets.

### 9. Platform & developer operations
- Service health, API latency/error rates, database readiness, queue/worker health, webhook delivery and deployment history.
- Feature flags and configuration changes only through dedicated, scoped backend controls with staged rollout and rollback.
- Diagnostics and support bundles must redact tokens, credentials, private message content and sensitive personal data.

### 10. Staff, access & audit
- Staff directory, role/permission matrix, least-privilege roles, MFA/session management and access reviews.
- Separate permissions for user support, moderation, LIVE operations, economy policy, payout review, security and platform configuration.
- Append-only audit trail: actor, action, target, reason, timestamp, request/correlation ID, before/after summary and outcome.
- High-risk actions require step-up authentication and/or two-person approval.

## Delivery principles

1. Inventory every existing backend route, database function, permission and data source before building a page.
2. For each module, define read contracts, mutation contracts, role requirements, audit events, rate limits and failure behavior.
3. Backend authorization is authoritative. UI visibility is not security.
4. Never expose Supabase service-role keys, payment secrets, admin JWT secrets or provider credentials to the browser.
5. Never fabricate data, success states, operational controls or metrics.
6. Use pagination, server-side filtering, bounded queries, idempotency keys and safe retries for operational workflows.
7. Destructive, financial and enforcement actions require confirmation, reason capture, explicit scope and an audit event.
8. Build responsive, accessible, keyboard-operable interfaces with loading, empty, stale, partial and error states.
9. Add contract, permission, integration and end-to-end tests for every shipped workflow.
10. Merge only after CI and security checks pass; verify the production deployment and a real read-only smoke test.

## Initial implementation sequence

1. Command-centre design system and responsive shell; replace placeholder anchors with explicit module status and working routes.
2. Backend contract and permissions inventory; expose only safe, role-scoped operational aggregates.
3. Command overview and operational alert inbox.
4. People and creator investigation.
5. Trust & Safety case management.
6. LIVE operations.
7. Finance/economy and payout review separation.
8. Communications/content, calls/realtime, support and platform operations.
9. Staff access governance, audit explorer, security review and full device/accessibility QA.

## Current verified baseline (repository audit)

- Existing pages: overview, sign-in/access-denied, LIVE economy and platform health.
- Overview cards for Creators and Safety currently point to placeholder anchors and are labelled Planned.
- Connected backend admin routes currently include admin auth, LIVE reward policy, LIVE Spark catalogue, LIVE economy reconciliation and payout review. Payout review remains separately permissioned.
- Existing general routes for safety reports, account deletion, calls, channels and discovery are user-facing APIs, not a complete staff-admin API.
- Therefore user management, moderation case management, support, broad analytics, content operations, staff RBAC and full observability require designed backend contracts and tests before corresponding UI controls can be called operational.

## Live milestone tracker — 2026-12-09

This is the canonical continuation point. Continue from the first incomplete item; do not restart the architecture or treat a phase list as completion.

| Workstream | State | Evidence |
|---|---|---|
| Platform command-centre architecture | Complete | Admin PR #8 merged |
| Crown Aurora shell and responsive overview | Complete | Admin PR #9 merged |
| Platform-admin access and overview API | Complete | Backend PR #279 merged; Render deployment LIVE |
| Dashboard platform access and verified totals | Production READY | Admin PR #10 merged; deployment `dpl_M6qVcBTuYYoEAgHH2a44aXuEy6dq` READY |
| People & creators read-only directory | Code merged; production deployment pending | Backend PR #280 and #283 merged; Render creator deployment `dep-dccnidrm8hqs73dirk7g` LIVE. Admin PR #11 and #16 merged |
| Private append-only admin audit ledger | Complete in production | Supabase migration `20261209153633`; backend PR #281 merged; service-role write/read verification passed |
| Audit trail explorer | Code merged; production deployment pending | Admin PR #12 merged |
| Trust & Safety case lifecycle | Backend live; dashboard code merged | Supabase migrations `20261209154123` and `20261209154507`; backend PR #282 merged; Render deployment LIVE. Admin PR #14 merged |
| LIVE room operations and report review | Backend live; dashboard code merged | Supabase migrations `20261209155359` and `20261209155628`; backend PR #284 and #285 merged; Render deployments `dep-dccnk1rtqb8s73bh2gt0` and `dep-dccnl4btqb8s73bh4o40` LIVE. Admin PR #17 merged |
| Creator operations directory | Code merged; production deployment pending | Supabase migration `20261209155020`; backend PR #283 merged; 7 creator records returned in bounded smoke query |
| People account actions and staff RBAC | Not started | Read-only identity/creator lookup exists; no suspension/restriction controls or staff role registry |
| Expanded LIVE moderation and room controls | Not started | Report status review exists; no room termination/participant removal controls |
| Content/channels, calls/realtime, support and advanced analytics | Not started | Dedicated scoped APIs and audited workflows required |

### Current deployment state

- Current admin main commit: `500ecc901ec0b59573665bf13204ff611869cff1`.
- Latest verified Vercel production deployment remains `dpl_71w6xerVspmjCAH6dMogTegSFeTM`, READY, commit `c554eddf1a1b180e35f92fef36b76f664cd59cca` (Trust & Safety console release).
- Admin PR #16 (creator directory and connected overview modules) and PR #17 (LIVE operations and report review console) are merged to main, but no newer Vercel production deployment is visible yet.
- A manual Vercel deployment request returned HTTP 402 because the free API deployment allowance exceeded 100 deployments for the day. Git integration produced the PR #14 production deployment automatically, but later main commits have not yet appeared in the deployment list. Do not repeatedly retry manual deployment creation; wait for quota reset or a new Git integration deployment.
- Render backend includes creator directory, LIVE room directory and LIVE report review endpoints; latest deployments are LIVE.
- Supabase safety smoke tests were rolled back: no persistent cases, notes or LIVE report fixtures were created.

### Exact continuation point

1. Verify Vercel production deployment for current admin main commit `500ecc901ec0b59573665bf13204ff611869cff1` when the deployment allowance permits; then smoke-test People, Creator Operations, Audit, Trust & Safety and LIVE Operations.
2. Continue the People/Creators domain with read-only account detail and creator performance context, then implement account restriction only after full backend enforcement, permissions, reason capture, appeal/reversal, idempotency and audit.
3. Expand LIVE room operations with scoped participant moderation and room termination, keeping those actions disabled until end-to-end safety and audit tests pass.
4. Build Content & Channels, Calls & Realtime, Support and Advanced Platform Intelligence.
5. Implement Staff Access Governance with least-privilege roles, MFA/step-up, access reviews and two-person approvals for high-risk financial actions.
6. Update this tracker after each merge/deployment with commit IDs, CI results, deployment IDs and smoke-test outcomes.

### Security guardrails that remain active

- `PLATFORM_ADMIN_USER_IDS` grants platform command-centre access; it does not grant LIVE economy or payout-review permissions.
- `LIVE_ECONOMY_ADMIN_USER_IDS` remains separate.
- `LIVE_PAYOUT_ADMIN_USER_IDS` and `LIVE_PAYOUTS_ENABLED` remain unchanged.
- Audit events and safety cases are private; browser code never receives service-role credentials.
- Safety case updates, internal notes and LIVE report status changes are audited; notes and audit records are append-only.
- LIVE room inventory excludes internal room names, media credentials and participant identities.
- No user, report, financial or activity metrics are fabricated.
