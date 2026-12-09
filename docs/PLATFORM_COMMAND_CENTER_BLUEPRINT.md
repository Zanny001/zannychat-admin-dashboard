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
| Platform command-centre architecture | Complete | Admin PR #8 merged as `189cd0be76d971a8413ca6dab82cfa0aa3a583d3` |
| Crown Aurora shell and responsive overview | Complete | Admin PR #9 merged as `d23ca2c0f53aea58807494cd5556bd2c6d8dfe3d`; Vercel production deployment READY |
| Backend platform-admin access and aggregate overview | Merged; production rollout in progress | Backend PR #279 merged as `93867d6e03ca9af75948135dfc958dc4a99d5273`; `PLATFORM_ADMIN_USER_IDS` saved in Render; env-pickup deploy `dep-dccn8r0ae00c73a9naq0` |
| Dashboard platform-access integration and real overview totals | CI passed; awaiting backend rollout before merge | Admin PR #10; preview deployment READY; do not merge until backend deploy is live |
| Trust & Safety case lifecycle | Not started | Existing `reports` table is intake-only; it has no staff case workflow |
| People and creator operations | Not started | Need scoped read model and explicit action APIs |
| LIVE operations expansion | Not started | Existing economy controls remain; full room operations require dedicated staff APIs |
| Finance, support, staff governance and audit explorer | Not started | Requires separate scopes, audit model and maker-checker controls |

### Exact continuation point

1. Finish and verify Render deployment `dep-dccn8r0ae00c73a9naq0`, which must pick up `PLATFORM_ADMIN_USER_IDS`.
2. Merge Admin PR #10 only after backend production is live; verify dashboard production deploy and platform access.
3. Continue implementing the staff Trust & Safety case lifecycle with immutable report intake, restricted internal notes, scoped review actions and append-only audit. Do not expose the current user-facing report table as an admin queue.
4. Continue People/Creators and LIVE operations using the same backend-enforced permission and audit pattern.
5. Keep this tracker updated with merged commit IDs, CI results and deployment IDs after each meaningful completion.
