import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
const read = (path) => fs.readFileSync(new URL(path, import.meta.url), "utf8");

test("admin identity uses the independent backend session and no Supabase Auth", () => {
  const auth = read("../lib/auth/admin.ts");
  const login = read("../app/api/auth/login/route.ts");
  const logout = read("../app/api/auth/logout/route.ts");
  assert.match(auth, /zannychat_admin_session/);
  assert.match(auth, /\/admin-auth\/session/);
  assert.match(auth, /\/admin\/platform\/access/);
  assert.doesNotMatch(auth, /supabase|createSupabase/i);
  assert.match(login, /\/admin-auth\/login/);
  assert.match(login, /httpOnly: true/);
  assert.match(login, /sameSite: "strict"/);
  assert.match(logout, /maxAge: 0/);
});

test("dashboard keeps the backend token server-side and proxies protected requests", () => {
  const proxy = read("../lib/backend/proxy.ts");
  const auth = read("../lib/auth/admin.ts");
  assert.match(proxy, /getAdminContext\(\)/);
  assert.match(proxy, /Authorization: "Bearer " \+ context.accessToken/);
  assert.match(proxy, /cache: "no-store"/);
  assert.match(auth, /cookies\(\)/);
  assert.doesNotMatch(auth, /localStorage|sessionStorage/);
});

test("mutating routes enforce same-origin and payout review stays separate", () => {
  const tier = read("../app/api/live-economy/tiers/[creatorId]/route.ts");
  const rules = read("../app/api/live-economy/rules/route.ts");
  const files = [tier, rules].join("\n");
  assert.match(files, /isSameOriginMutation/);
  assert.doesNotMatch(files, /payout-review|LIVE_PAYOUT_ADMIN_USER_IDS/);
});

test("deployment examples expose only the dashboard backend URL", () => {
  const example = read("../.env.example");
  assert.match(example, /ZANNYCHAT_BACKEND_URL/);
  assert.doesNotMatch(example, /SUPABASE|ADMIN_AUTH_JWT_SECRET|ADMIN_AUTH_USERS/);
});

test("Supabase SSR proxy refresh is removed", () => {
  const proxy = read("../proxy.ts");
  assert.doesNotMatch(proxy, /supabase|createServerClient/);
});

test("platform overview uses backend aggregates and LIVE economy retains its own permission boundary", () => {
  const home = read("../app/page.tsx");
  const economy = read("../app/live-economy/page.tsx");
  assert.match(home, /\/admin\/platform\/overview/);
  assert.match(home, /registeredUsers/);
  assert.match(home, /reportsReceived/);
  assert.match(home, /Unavailable/);
  assert.match(economy, /\/live\/admin\/reward-policy\/access/);
  assert.match(economy, /economyAccess\?\.isAdmin !== true/);
});

test("people directory uses the platform-admin backend search and renders only bounded profile fields", () => {
  const page = read("../app/people/page.tsx");
  const shell = read("../components/AdminShell.tsx");
  assert.match(page, /\/admin\/platform\/users/);
  assert.match(page, /limit=25/);
  assert.match(page, /encodeURIComponent\(query\)/);
  assert.match(page, /username/);
  assert.match(page, /No empty result is assumed/);
  assert.doesNotMatch(page, /email\s*:\s*|status\s*:\s*|message_id/i);
  assert.match(shell, /href: "\/people"/);
});

test("audit explorer reads only the protected append-only audit API", () => {
  const page = read("../app/audit/page.tsx");
  const shell = read("../components/AdminShell.tsx");
  assert.match(page, /\/admin\/platform\/audit/);
  assert.match(page, /actorId/);
  assert.match(page, /action/);
  assert.match(page, /Metadata/);
  assert.match(page, /append-only/i);
  assert.match(shell, /href: "\/audit"/);
});

test("Trust and Safety console uses authenticated backend proxies for report and case workflows", () => {
  const page = read("../app/safety/page.tsx");
  const consoleSource = read("../components/SafetyCaseConsole.tsx");
  const proxy = read("../lib/backend/proxy.ts");
  const caseRoute = read("../app/api/platform-safety/cases/[caseId]/route.ts");
  assert.match(page, /\/admin\/platform\/safety\/reports/);
  assert.match(page, /\/admin\/platform\/safety\/cases/);
  assert.match(consoleSource, /Create investigation case/);
  assert.match(consoleSource, /reportDrafts/);
  assert.match(consoleSource, /severities\.map/);
  assert.match(consoleSource, /categories\.map/);
  assert.match(consoleSource, /Internal case note/);
  assert.match(consoleSource, /Save case changes/);
  assert.match(proxy, /"GET" \| "POST" \| "PATCH"/);
  assert.match(caseRoute, /isSameOriginMutation/);
  assert.match(caseRoute, /proxyAdminRequest/);
  assert.match(consoleSource, /reportsAvailable/);
  assert.match(consoleSource, /casesAvailable/);
});

test("Trust and Safety mutations are same-origin proxied and never expose backend credentials", () => {
  const proxy = read("../lib/backend/proxy.ts");
  const cases = read("../app/api/platform-safety/cases/route.ts");
  const update = read("../app/api/platform-safety/cases/[caseId]/route.ts");
  const notes = read("../app/api/platform-safety/cases/[caseId]/notes/route.ts");
  const consoleSource = read("../components/SafetyCaseConsole.tsx");
  assert.match(proxy, /getAdminContext/);
  assert.match(proxy, /Authorization: "Bearer " \+ context\.accessToken/);
  assert.match(proxy, /"GET" \| "POST" \| "PATCH"/);
  assert.match(cases, /isSameOriginMutation/);
  assert.match(update, /isSameOriginMutation/);
  assert.match(notes, /isSameOriginMutation/);
  assert.match(consoleSource, /platform-safety\/cases/);
  assert.match(consoleSource, /View internal note history/);
  assert.match(consoleSource, /append-only case history/i);
});

test("creator operations directory uses the audited creator endpoint without exposing finance fields", () => {
  const page = read("../app/creators/page.tsx");
  const shell = read("../components/AdminShell.tsx");
  assert.match(page, /\/admin\/platform\/creators/);
  assert.match(page, /total_streams/);
  assert.match(page, /active_streams/);
  assert.match(page, /tier_key/);
  assert.match(page, /Earnings and payout details remain/);
  assert.doesNotMatch(page, /net_minor|gross_minor|bank_account|account_number|provider_transfer_code/);
  assert.match(shell, /href: "\/creators"/);
});

test("LIVE operations directory uses the scoped backend room inventory and excludes media credentials", () => {
  const page = read("../app/live-operations/page.tsx");
  const shell = read("../components/AdminShell.tsx");
  assert.match(page, /\/admin\/platform\/live\/rooms/);
  assert.match(page, /active_participants/);
  assert.match(page, /report_count/);
  assert.match(page, /experience_mode/);
  assert.match(page, /room_name|media tokens/);
  assert.match(shell, /href: "\/live-operations"/);
  assert.doesNotMatch(page, /livekit_token|room_name\s*:/i);
});

test("LIVE report review uses same-origin proxy and requires a reason", () => {
  const page = read("../app/live-operations/page.tsx");
  const consoleSource = read("../components/LiveReportReviewConsole.tsx");
  const proxy = read("../app/api/platform-live/reports/[reportId]/route.ts");
  assert.match(page, /\/admin\/platform\/live\/reports/);
  assert.match(page, /LiveReportReviewConsole/);
  assert.match(consoleSource, /Review reason/);
  assert.match(consoleSource, /resolved/);
  assert.match(consoleSource, /dismissed/);
  assert.match(proxy, /isSameOriginMutation/);
  assert.match(proxy, /proxyAdminRequest/);
  assert.doesNotMatch(consoleSource, /terminate|remove participant|ban user/i);
});

test("staff governance uses protected backend role APIs and preserves payout separation", () => {
  const page = read("../app/staff/page.tsx");
  const manager = read("../components/StaffManager.tsx");
  const proxy = read("../lib/backend/proxy.ts");
  const route = read("../app/api/platform-admin/staff/[userId]/route.ts");
  assert.match(page, /\/admin\/platform\/staff/);
  assert.match(manager, /super_admin/);
  assert.match(manager, /trust_safety/);
  assert.match(manager, /payout_reviewer/);
  assert.match(manager, /LIVE_PAYOUT_ADMIN_USER_IDS/);
  assert.match(manager, /PLATFORM_ADMIN_USER_IDS/);
  assert.match(manager, /reason/);
  assert.match(proxy, /"GET" \| "POST" \| "PATCH" \| "PUT"/);
  assert.match(route, /isSameOriginMutation/);
  assert.match(route, /proxyAdminRequest/);
  assert.doesNotMatch(manager, /type=[\"']password[\"']|service_role_key|SUPABASE_SERVICE_ROLE_KEY|ADMIN_AUTH_JWT_SECRET/i);
});

test("navigation is filtered by backend-granted staff permissions", () => {
  const auth = read("../lib/auth/admin.ts");
  const shell = read("../components/AdminShell.tsx");
  const overview = read("../app/page.tsx");
  assert.match(auth, /permissions: string\[\]/);
  assert.match(auth, /access\?\.permissions/);
  assert.match(shell, /permissionByHref/);
  assert.match(shell, /visibleGroups/);
  assert.match(overview, /permissions=\{context\.permissions\}/);
});

test("Channels and Content console uses scoped channel/report APIs and audited review proxies", () => {
  const page = read("../app/content/page.tsx");
  const consoleSource = read("../components/ContentReportReviewConsole.tsx");
  const proxy = read("../app/api/platform-content/reports/[reportId]/route.ts");
  const shell = read("../components/AdminShell.tsx");
  assert.match(page, /\/admin\/platform\/channels/);
  assert.match(page, /\/admin\/platform\/content\/reports/);
  assert.match(page, /ContentReportReviewConsole/);
  assert.match(consoleSource, /content_excerpt/);
  assert.match(consoleSource, /reviewed/);
  assert.match(consoleSource, /dismissed/);
  assert.match(consoleSource, /Required audit reason/);
  assert.match(proxy, /isSameOriginMutation/);
  assert.match(proxy, /proxyAdminRequest/);
  assert.match(shell, /"\/content": "content.read"/);
  assert.doesNotMatch(consoleSource, /delete post|suspend channel|ban user/i);
});

test("Calls and Realtime console uses the scoped read-only call register", () => {
  const page = read("../app/calls-operations/page.tsx");
  const shell = read("../components/AdminShell.tsx");
  const overview = read("../app/page.tsx");
  assert.match(page, /\/admin\/platform\/calls/);
  assert.match(page, /calls\.read/);
  assert.match(page, /participant_count/);
  assert.match(page, /signaling payloads/);
  assert.match(shell, /"\/calls-operations": "calls\.read"/);
  assert.match(overview, /href: "\/calls-operations"/);
  assert.doesNotMatch(page, /recording_url|media_token|signal_payload|message_body/);
});

test("People account detail uses the audited read-only backend detail contract", () => {
  const page = read("../app/people/[userId]/page.tsx");
  const people = read("../app/people/page.tsx");
  assert.match(page, /\/admin\/platform\/users\//);
  assert.match(page, /conversation_count/);
  assert.match(page, /direct_call_count/);
  assert.match(page, /reports_received/);
  assert.match(page, /live_stream_count/);
  assert.match(page, /channel_count/);
  assert.match(page, /Every account detail view is recorded/);
  assert.match(page, /User-authored profile status text is intentionally excluded/);
  assert.doesNotMatch(page, /user\.status|status:string/);
  assert.match(people, /Open profile/);
  assert.doesNotMatch(page, /email_address|phone_number|message_body|recording_url|media_token/);
});

test("administrator session security uses scoped backend permissions and same-origin revocation", () => {
  const page = read("../app/security/sessions/page.tsx");
  const manager = read("../components/AdminSessionManager.tsx");
  const inventory = read("../app/api/auth/sessions/route.ts");
  const revoke = read("../app/api/auth/sessions/[sessionId]/revoke/route.ts");
  const logout = read("../app/api/auth/logout/route.ts");
  const signOutButton = read("../components/SignOutButton.tsx");
  const signIn = read("../app/sign-in/page.tsx");
  const shell = read("../components/AdminShell.tsx");
  const overview = read("../app/page.tsx");
  assert.match(page, /\/admin-auth\/sessions/);
  assert.match(shell, /platform.security.sessions.read/);
  assert.match(manager, /Revoke session/);
  assert.match(manager, /Revoke & sign out/);
  assert.match(manager, /reason/);
  assert.match(inventory, /proxyAdminRequest/);
  assert.match(revoke, /isSameOriginMutation/);
  assert.match(revoke, /proxyAdminRequest/);
  assert.match(logout, /\/admin-auth\/logout/);
  assert.match(logout, /revocationConfirmed/);
  assert.match(logout, /alreadyRevoked/);
  assert.match(manager, /alreadyRevoked:true/);
  assert.match(signOutButton, /revocation=unconfirmed/);
  assert.match(signIn, /backend could not confirm revocation/);
  assert.match(shell, /"\/security\/sessions": "platform.security.sessions.read"/);
  assert.match(overview, /href: "\/security\/sessions"/);
  assert.match(overview, /visibleModules = modules.filter/);
});

test("Calls and Realtime includes privacy-minimized client diagnostic summaries", () => {
  const page = read("../app/calls-operations/page.tsx");
  assert.match(page, /\/admin\/platform\/calls\/diagnostics/);
  assert.match(page, /Client error intelligence/);
  assert.match(page, /No persisted call error reports/);
  assert.match(page, /not a complete call-quality score/);
  assert.doesNotMatch(page, /componentStack|signal_payload|recording_url|user_email/);
});

test("Support Centre is wired to scoped case APIs and separates internal notes", () => {
  const page = read("../app/support/page.tsx");
  const manager = read("../components/SupportCaseManager.tsx");
  const queue = read("../app/api/platform-support/cases/route.ts");
  const detail = read("../app/api/platform-support/cases/[caseId]/route.ts");
  const messages = read("../app/api/platform-support/cases/[caseId]/messages/route.ts");
  const assignees = read("../app/api/platform-support/assignees/route.ts");
  const shell = read("../components/AdminShell.tsx");
  const overview = read("../app/page.tsx");
  assert.match(page, /\/admin\/platform\/support\/cases/);
  assert.match(shell, /support.read/);
  assert.match(manager, /Internal note/);
  assert.match(manager, /Reply to user/);
  assert.match(manager, /reason of at least 5 characters/);
  assert.match(manager, /internalNote/);
  assert.match(queue, /proxyAdminRequest/);
  assert.match(detail, /isSameOriginMutation/);
  assert.match(messages, /isSameOriginMutation/);
  assert.match(assignees, /support\/assignees/);
  assert.match(shell, /"\/support": "support.read"/);
  assert.match(overview, /href: "\/support"/);
});

test("Support case workspace includes a server-audited lifecycle timeline", () => {
  const manager = read("../components/SupportCaseManager.tsx");
  assert.match(manager, /CASE LIFECYCLE/);
  assert.match(manager, /detail\.events/);
  assert.match(manager, /event\.reason/);
  assert.match(manager, /event\.actor_name/);
});

test("Support Centre displays only backend-calculated backlog and response metrics", () => {
  const page = read("../app/support/page.tsx");
  assert.match(page, /\/admin\/platform\/support\/metrics\?days=7/);
  assert.match(page, /OPEN BACKLOG/);
  assert.match(page, /URGENT BACKLOG/);
  assert.match(page, /UNASSIGNED/);
  assert.match(page, /MEDIAN FIRST RESPONSE/);
  assert.match(page, /MEDIAN RESOLUTION/);
  assert.match(page, /Metrics are not fabricated/);
  assert.match(page, /No response yet/);
});

test("Support queue exposes an explicit refresh control for new customer requests", () => {
  const manager = read("../components/SupportCaseManager.tsx");
  assert.match(manager, /Refresh queue/);
  assert.match(manager, /router\.refresh\(\)/);
  assert.match(manager, /aria-label="Refresh support queue"/);
});

test("Support staff sees push acceptance status without claiming delivery", () => {
  const manager = read("../components/SupportCaseManager.tsx");
  assert.match(manager, /Expo accepted/);
  assert.match(manager, /delivery is not guaranteed/);
  assert.match(manager, /no registered push device/);
  assert.match(manager, /push delivery could not be confirmed/);
});

test("LIVE operations exposes room-scoped participant moderation only to authorized staff", () => {
  const page = read("../app/live-operations/page.tsx");
  const manager = read("../components/LiveParticipantManager.tsx");
  const listProxy = read("../app/api/platform-live/rooms/[streamId]/participants/route.ts");
  const removeProxy = read("../app/api/platform-live/rooms/[streamId]/participants/[userId]/remove/route.ts");
  const restoreProxy = read("../app/api/platform-live/rooms/[streamId]/participants/[userId]/restore/route.ts");
  assert.match(page, /live\.participants\.moderate/);
  assert.match(page, /LiveParticipantManager/);
  assert.match(manager, /canModerate/);
  assert.match(manager, /reason.trim\(\).length<5/);
  assert.match(manager, /This does not suspend their ZannyChat account/);
  assert.match(manager, /LiveKit disconnect is not confirmed/);
  assert.match(manager, /may request to rejoin/);
  assert.match(listProxy, /proxyAdminRequest/);
  assert.match(removeProxy, /isSameOriginMutation/);
  assert.match(restoreProxy, /isSameOriginMutation/);
});

test("LIVE moderation reports push acceptance without claiming push delivery", () => {
  const manager = read("../components/LiveParticipantManager.tsx");
  assert.match(manager, /Expo accepted/);
  assert.match(manager, /delivery is not guaranteed/);
  assert.match(manager, /no registered push device/);
  assert.match(manager, /push delivery was not confirmed/);
});

test("LIVE participant controls are disabled for ended rooms", () => {
  const manager = read("../components/LiveParticipantManager.tsx");
  assert.match(manager, /roomStatus==="live"/);
  assert.match(manager, /This room has ended\. Participant actions are disabled/);
});
