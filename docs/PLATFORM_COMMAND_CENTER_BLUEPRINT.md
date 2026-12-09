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

## Live milestone tracker — 2026-12-09 (current continuation point)

Continue from the first incomplete item. Preserve completed work and do not claim production availability until the relevant deployment and authenticated smoke test pass.

| Workstream | State | Evidence |
|---|---|---|
| Crown Aurora command-centre shell, responsive overview and premium navigation | Merged | Admin PRs #8/#9 |
| Platform-admin authentication and overview aggregates | Merged | Backend PR #279; dashboard PR #10 |
| People directory and profile intelligence | Backend and dashboard merged; production deployment pending for latest additions | Backend PRs #280/#289/#290; dashboard PRs #11/#23 |
| Creator Operations directory | Backend and dashboard merged | Supabase migration 20261209155020; backend PR #283; dashboard PR #16 |
| Append-only admin audit ledger and explorer | Backend and dashboard merged | Migration 20261209153633; backend PR #281; dashboard PR #12 |
| Trust & Safety investigations | Backend and dashboard merged | Migrations 20261209154123/20261209154507; backend PR #282; dashboard PR #14 |
| LIVE room directory and report review | Backend and dashboard merged | Migrations 20261209155359/20261209155628; backend PRs #284/#285; dashboard PR #17 |
| LIVE participant moderation and viewer restoration | Backend deployed; dashboard merged | Migration 20261209170100; backend PR #299; Render deployment dep-dccp176417fc73clqbb0; dashboard PR #36 |
| Staff access governance and scoped RBAC | Merged | Backend PR #286; dashboard staff module |
| Channels & Content operations | Merged; previous Vercel production build READY | Backend PR #287; dashboard PR #20; Vercel dpl_9ac76p2b5Q7HFPzfCR7LCU8NnJmd |
| Calls & Realtime operations register | Backend and dashboard merged; production deployment pending | Migration 20261209162000; backend PR #288; dashboard PR #21 |
| Redacted call error telemetry | Backend and dashboard merged; production deployment pending | Migration 20261209165000; backend PR #292; dashboard PR #27 |
| Administrator session registry and revocation | Backend and dashboard merged; production deployment pending | Migrations 20261209163000/20261209163200; backend PR #291; dashboard PRs #25/#28 |
| Support case lifecycle, private notes, assignees and case timeline | Backend deployed; dashboard merged | Migrations 20261209165500/20261209165600/20261209165700; backend PRs #293/#295 |
| Support response and resolution metrics | Backend deployed; dashboard merged | Migration 20261209165900; backend PR #297; dashboard PR #34 |
| Customer support push notifications | Backend deployed; dashboard feedback merged | Backend PR #298; dashboard PR #35 |
| In-app customer Support Centre | Frontend code merged; not yet released to installed production app | Frontend PRs #406/#407; frontend main 0ccd4c7aa47b73882437bea65a16a89018b19b7c |
| Support message author retention | Supabase migration applied; code tracked in backend main | Migration 20261209165800; backend PR #296 |
| Whole-room LIVE termination | Not implemented | Requires replay finalization, egress cleanup, audit and recovery controls |
| Account restrictions and appeals | Not implemented | Must include enforcement at API/domain boundaries, expiry, appeal and reversal |
| Calls quality telemetry | Partial | Error-class telemetry exists; RTT/jitter/packet-loss/connection setup metrics not yet instrumented |
| Advanced security | Partial | Session revocation exists; MFA/step-up, access review and break-glass remain |
| Platform alert inbox and business intelligence | Not implemented | Requires trustworthy event/metric contracts and runbooks |

### Current verified deployment state

- Backend main: 28841bdbbedf279957860a37b49df7b2c7cc703a.
- Admin dashboard main: ee5d72b680bb351f983d816eab9660c4e750dd85.
- Mobile frontend main: 0ccd4c7aa47b73882437bea65a16a89018b19b7c.
- Render LIVE participant moderation deployment: dep-dccp176417fc73clqbb0; verify final deployment status and health logs before any live-room action.
- LIVE participant moderation permission is granted only to super_admin and trust_safety. Current configured super-admin permission check passed.
- Production currently has zero active LIVE rooms, zero joined viewer/guest participant rows and zero blocked participant rows. Therefore, the new removal/restore workflow has passed CI and schema/permission checks but has not been exercised against a real active production room. Do not create fake live participants to test it.
- Support metrics currently show zero support cases/backlog and null median response/resolution values because no support requests have been submitted. No synthetic support records were inserted.
- Support case tables are private and RLS-enabled. User APIs derive user identity from authenticated session and only return that user's cases. Internal notes and staff-only lifecycle reasons are excluded from customer APIs.
- Public staff support replies trigger a generic Expo push attempt. The payload contains case/message identifiers and generic text only; no private message body. Internal notes do not trigger push. Expo acceptance is not equivalent to confirmed device delivery.
- Mobile Help screen and push deep-link source are merged and passed CI, but no EAS production build or store release has been created. Do not claim users have received the new app UI yet.
- Latest Vercel deployments returned for the admin project are READY previews only (latest: dpl_GvnVMwFAKooWtr8UphiafVBmaHdE, branch feat/admin-live-participant-controls). The latest known production deployment remains dpl_9ac76p2b5Q7HFPzfCR7LCU8NnJmd on the earlier Channels & Content code. There is no verified production deployment for admin main ee5d72b680bb351f983d816eab9660c4e750dd85.
- Manual Vercel deployment creation previously returned HTTP 402 after the daily deployment allowance was exceeded. Do not repeatedly retry manual deployments; investigate Git production-branch/auto-deploy settings and retry after the allowance resets.
- Dashboard production smoke tests for Support Centre, LIVE participant controls, Admin Sessions, People account detail and Calls & Realtime remain pending until the correct main deployment is READY.

### Exact continuation point

1. Verify Render dep-dccp176417fc73clqbb0 is LIVE and inspect startup/health logs. Do not attempt participant removal while production has no active rooms.
2. Resolve Vercel's missing main-branch production deployment. Confirm production branch is main, Git auto-deploy is enabled and environment variables remain configured; do not replace the project or domain.
3. After deployment, sign out/in once and smoke-test admin session registration/revocation, Support Centre metrics/queue/case timeline, People detail, Calls & Realtime and LIVE room participant directory.
4. Test LIVE participant removal/restoration only during a real active test stream with an authorized moderator, recording whether LiveKit disconnect was confirmed. Never manufacture production participants.
5. Complete whole-room termination only after implementing safe replay/egress finalization, cleanup, reason capture, idempotency, audit and recovery/restore behavior.
6. Continue Calls & Realtime with privacy-safe RTT, jitter, packet loss, connection setup duration and disconnect metrics. Do not collect ICE candidate strings, signaling payloads, media, private messages or user IPs.
7. Add account restrictions only when enforcement is wired into every affected domain endpoint and an audited appeal/reversal path exists.
8. Complete MFA/step-up, access reviews, break-glass controls and dual approval for high-risk actions.
9. Add support notifications, metrics and attachments only with clear delivery semantics, privacy, retention and abuse controls; no invented SLA targets.
10. Build operational alerts and business intelligence only from verified telemetry, with severity, owner and runbook.
11. Update this tracker after every merge with commit IDs, CI, deployment IDs and smoke-test results.

### Security guardrails

- Backend RBAC is authoritative; frontend navigation filtering is not authorization.
- Platform access, LIVE economy, payout review and LIVE participant moderation are separate permission scopes.
- LIVE participant removal is scoped to one room and does not suspend the account. Creator removal is rejected. Removed guests require a new creator invitation; blocked viewers can be restored with an audited reason.
- If database blocking succeeds but LiveKit disconnect cannot be confirmed, the endpoint returns a partial failure and the operator must retry; never claim a completed disconnect.
- Internal LiveKit room names and media credentials remain server-side.
- Support tables/messages remain private; internal notes never reach customer APIs or push payloads.
- Support messages are not copied into audit metadata.
- Session registry stores hashes of session identifiers, not bearer tokens.
- Diagnostics are allow-listed, redacted and time-limited.
- No fake users, support cases, reports, calls, live participants, financial balances or platform metrics.
