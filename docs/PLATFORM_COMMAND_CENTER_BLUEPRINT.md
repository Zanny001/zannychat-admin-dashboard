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

## Live milestone tracker — 2026-12-09 (continuation checkpoint)

Continue from the first incomplete workstream. Do not restart completed modules or claim a page is operational until its backend contract, authorization, CI, deployment and authenticated production smoke test are verified.

| Workstream | State | Evidence |
|---|---|---|
| Crown Aurora command-centre shell and responsive overview | Merged; production READY | Admin PR #8/#9 |
| Platform-admin authentication and overview aggregates | Complete | Backend PR #279; dashboard PR #10 |
| People directory | Merged; latest verified production code | Backend PR #280; dashboard PR #11 |
| People account detail and activity intelligence | Backend deployed; dashboard merged, production deployment pending | Backend PRs #289/#290; migrations 20261209162500 and 20261209162600; Render dep-dcco8a17lnhs73ap7nn0; dashboard PR #23 |
| Creator Operations directory | Merged; latest verified production code | Migration 20261209155020; backend PR #283; dashboard PR #16 |
| Append-only admin audit ledger and explorer | Merged; latest verified production code | Migration 20261209153633; backend PR #281; dashboard PR #12 |
| Trust & Safety investigations | Merged; latest verified production code | Migrations 20261209154123, 20261209154507; backend PR #282; dashboard PR #14 |
| LIVE room directory and report review | Merged; latest verified production code | Migrations 20261209155359, 20261209155628; backend PRs #284/#285; dashboard PR #17 |
| Staff access governance and scoped RBAC | Merged; latest verified production code | Backend PR #286; dashboard staff module merged |
| Channels & Content operations | Latest verified Vercel production build | Backend PR #287; dashboard PR #20; Vercel dpl_9ac76p2b5Q7HFPzfCR7LCU8NnJmd READY |
| Calls & Realtime operations register | Backend deployed; dashboard merged, production deployment pending | Migration 20261209162000; backend PR #288; dashboard PR #21 |
| Redacted call error telemetry | Backend deployed; dashboard merged, production deployment pending | Migration 20261209165000; backend PR #292; Render dep-dccoeop7lnhs73apluj0 (later deactivated by newer deploy); dashboard PR #27 |
| Administrator session security and revocation | Backend deployed; dashboard merged, production deployment pending | Migrations 20261209163000 and 20261209163200; backend PR #291; dashboard PR #25 and #28 |
| Support case management backend | Deployed on Render | Migration 20261209165500; backend PR #293; Render dep-dccojn6417fc73cku6a0 (later deactivated by newer deploy) |
| Support assignee directory | Deployed on Render | Migration 20261209165600; included in backend PR #293 |
| Support case lifecycle timeline | Backend deployed; dashboard merged, production deployment pending | Migration 20261209165700; backend PR #295 merged as 890190b7b9b9c6412f0249cf6ac73a5e5182cb90; Render dep-dccomtsipgvc738rn2o0 LIVE; dashboard PR #31 merged as 7ed4a26f3e25593ee80e1fd15a5a245bfc9917a8 |
| Support user experience in mobile app | Frontend implementation in CI; not merged yet | Frontend PR #406; current head fa590284fa7487851482e1f90ec513e087fce166; dependency and frontend-quality checks pass; client-quality and bundle-exposure audits still running |
| Live ICE/TURN quality telemetry and incident drill-down | Partial | Aggregated allow-listed client error classes are persisted and summarized; no ICE candidate, packet loss, jitter or per-call network quality telemetry exists yet |
| Account restriction and appeal workflows | Not started | No complete audited enforcement + appeal/reversal workflow |
| LIVE room termination and participant moderation | Not started | Room inventory and report review exist; no safe enforcement action APIs |
| Advanced security operations | Partial | Session revocation exists; MFA/step-up, access review, break-glass and incident response remain |
| Operational alert inbox and advanced platform intelligence | Not started | Requires verified telemetry, alert ownership, severity and runbook contracts |

### Current verified deployment state

- Admin main commit: 7ed4a26f3e25593ee80e1fd15a5a245bfc9917a8.
- Latest Vercel production deployment visible: dpl_9ac76p2b5Q7HFPzfCR7LCU8NnJmd, READY, commit f194ae767e49e66c0707aa5257119b5a92ca4c0e (Channels & Content console).
- No Vercel deployment exists yet for main commit 7ed4a26f3e25593ee80e1fd15a5a245bfc9917a8. Calls & Realtime, diagnostics, People account detail, Admin Sessions and Support Centre are merged and CI-passing but not verified live on the production domain.
- Manual Vercel deployment API previously returned HTTP 402 after the daily deployment allowance was exceeded. Git-linked project is confirmed, but automatic deployment for recent main commits has not appeared. Do not repeatedly retry manual deployment creation.
- Backend main includes staff RBAC, content operations, Calls & Realtime, account detail, revocable admin sessions, redacted diagnostics and support case management. Latest Render deployment dep-dccomtsipgvc738rn2o0 is LIVE on commit 890190b7b9b9c6412f0249cf6ac73a5e5182cb90.
- Support case tables are private and RLS-enabled; anon/authenticated cannot execute support RPCs; service_role can. Super-admin has support.read/manage. One enabled support assignee (the configured super-admin) was found. No support cases or messages were inserted into production.
- User support APIs derive identity from the authenticated session and return only the user's own cases. Internal staff notes and staff-only lifecycle reasons are excluded from user APIs.
- Admin support queue supports search, priority/status filters, staff assignment, reason-required updates, public replies, internal notes and a per-case lifecycle timeline. Support-agent permissions remain isolated from payout and LIVE economy.
- Admin session registry has RLS enabled; anon/authenticated cannot execute registry functions; service_role can. New independent-admin logins register hashed session identifiers and validate revocation state on every protected request. Existing pre-registry tokens remain valid until expiry; after dashboard deployment, sign out and sign in once to create a registered session.
- Account-detail RPC is SECURITY INVOKER and service_role-only. profiles.status is user-authored profile text and is excluded from admin detail.
- Calls RPC is SECURITY INVOKER and service_role-only; production read-only smoke query returned 50 of 105 call records.
- Diagnostic telemetry stores only allow-listed sector, route, platform, error class, phase and timestamps; no user ID, email, IP, URL, message body, component stack or media data. Retention is 30 days.
- Support case tables and messages are private; customer APIs cannot retrieve internal notes or staff-only lifecycle reasons.

### Exact continuation point

1. Verify Vercel deployment for main commit 7ed4a26f3e25593ee80e1fd15a5a245bfc9917a8 reaches READY. Then smoke-test People account detail, Calls & Realtime diagnostics, Admin Sessions and Support Centre using real authorized roles.
2. After the mobile support PR passes all checks, merge it and run the app release audit; do not claim it is available to users until an app release is built and delivered.
3. Sign out/in once after dashboard deployment and verify Admin Sessions lists the registered session; test revoking a secondary session and confirm its next protected request is rejected.
4. Continue Calls & Realtime with trustworthy ICE/TURN, packet-loss, jitter, connection duration and LiveKit health telemetry; never collect media, signaling payloads or private conversation content.
5. Add support notifications, response/resolution metrics and attachment handling only with privacy, retention and abuse controls. Do not invent SLA targets.
6. Add LIVE enforcement only after action-specific permissions, reason capture, idempotency, safety checks, audit, reversal/appeal and integration tests.
7. Add account restriction/appeal workflows with policy, expiry, evidence, audit and reversal requirements; never treat user-authored profile text as account status.
8. Complete advanced security: MFA/step-up, access review, break-glass controls and two-person approval for high-risk actions.
9. Build actionable alerts and platform intelligence only from verified telemetry; each alert needs severity, impact, owner and runbook.
10. After each workstream: update this tracker, run CI, merge only a clean passing PR, verify Render/Vercel deployment, and perform authenticated production smoke checks.

### Security guardrails

- Platform access is governed by backend staff RBAC; navigation and command-centre module cards are filtered by backend-granted permissions.
- PLATFORM_ADMIN_USER_IDS is only the super-admin bootstrap/override boundary. It does not silently grant payout-review or LIVE economy permissions.
- LIVE_ECONOMY_ADMIN_USER_IDS, LIVE_PAYOUT_ADMIN_USER_IDS and LIVE_PAYOUTS_ENABLED remain independent; do not alter them as part of platform-admin work.
- Service-role credentials remain server-side. Admin RPCs are SECURITY INVOKER and service-role-only where used.
- Reads that expose operational data are bounded, paginated and audited.
- Calls operations exposes participant display names, call type, lifecycle status and timestamps only; never expose audio/video, signaling payloads, recordings or internal media identifiers.
- Account detail omits user-authored profile status text, contact details, private messages and media credentials.
- Session registry stores SHA-256 hashes of session identifiers, not bearer tokens. Session list/revoke is restricted to the signed-in administrator's own account and audited.
- Diagnostic telemetry is allow-listed, redacted, identity-free and time-limited.
- Support case tables and messages are private; customer APIs cannot retrieve internal notes or staff-only lifecycle reasons.
- No fake users, metrics, alerts, moderation outcomes, support cases or finance totals.
